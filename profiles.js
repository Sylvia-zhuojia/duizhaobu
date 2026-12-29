const { repairBasis } = require("./astro-dialogue/scripts/reading.cjs");
const { hasSky } = require("./astro-dialogue/scripts/compare.cjs");
let opening;
function database() {
  if (opening) return opening;
  opening = new Promise((resolve, reject) => {
    const req = indexedDB.open("duizhaobu-local-people-v1", 1);
    req.onupgradeneeded = () =>
      req.result.createObjectStore("profiles", { keyPath: "id" });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
    req.onblocked = () => reject(Error("请关闭其他工作台标签后重试。"));
  });
  return opening;
}
async function txn(mode, work) {
  const db = await database();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("profiles", mode);
    const result = work(tx.objectStore("profiles"));
    tx.oncomplete = () => resolve(result?.result);
    tx.onabort = () =>
      reject(Error("浏览器无法保存。请先检查可用空间与本地存储权限。"));
  });
}
const list = () => txn("readonly", (s) => s.getAll());
const remove = (id) => txn("readwrite", (s) => s.delete(id));
const write = (items) =>
  txn("readwrite", (s) => {
    for (const it of items) s.put(it);
  });
const uid = () =>
  Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 12);
const str = (x, n = 160) => (typeof x === "string" ? x.trim().slice(0, n) : "");
const key = (k) =>
  typeof k === "string" && /^[a-z0-9-]{6,60}$/.test(k) ? k : "";
const genders = Object.freeze(["男", "女", "其他"]);
// Restored legacy profiles can lack the field. New profiles require an explicit choice.
function create(p) {
  if (!genders.includes(p?.gender)) throw Error("请先选择性别。");
  return normalize(p);
}
function normalize(p) {
  if (
    !str(p?.name) ||
    !Array.isArray(p.rows) ||
    p.rows.length !== 5 ||
    !p.rows.every((r) => typeof r?.basis === "string")
  )
    throw Error("档案需要昵称和五栏资料，缺失的资料可以留空。");
  const o = {
    depth: require("./astro-dialogue/scripts/reading.cjs").normalize(p.depth),
    id: key(p.id) || uid(),
    updated:
      Number.isSafeInteger(p.updated) && p.updated > 0 && p.updated < 9e15
        ? p.updated
        : Date.now(),
    name: str(p.name, 40),
    ...(genders.includes(p.gender) ? { gender: p.gender } : {}),
    birthday: /^\d{4}-\d{2}-\d{2}$/.test(p.birthday) ? p.birthday : "",
    city: str(p.city, 80),
    group: str(p.group, 40),
    note: str(p.note, 1000),
    other: p.other === true,
    habits: [0, 1, 2].map((i) =>
      [0, 1, 2].includes(p.habits?.[i]) ? p.habits[i] : -1,
    ),
    rows: p.rows.map((r, i) => ({
      basis: repairBasis(str(r.basis, 12000), i),
      why: "",
      status: "待核",
    })),
  };
  const s = p.sky;
  if (s) {
    if (
      !Array.isArray(s.pillars) ||
      s.pillars.length !== 4 ||
      !Array.isArray(s.palaces) ||
      s.palaces.length !== 5 ||
      typeof s.time !== "string" ||
      !/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(s.time) ||
      !s.pillars.every((v) =>
        /^[甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥]$/.test(v),
      ) ||
      !s.palaces.every((v) => str(v)) ||
      (s.deg && !hasSky(s))
    )
      throw Error("请检查档案中保存的排盘数据。");
    o.sky = {
      time: str(s.time, 24),
      day: str(s.day),
      leap: str(s.leap),
      pillars: s.pillars.map((v) => str(v, 4)),
      palaces: s.palaces.map((v) => str(v, 100)),
    };
    for (const k of ["place", "lunar", "solarTime"])
      if (str(s[k])) o.sky[k] = str(s[k], 64);
    if (s.clock === "solar") o.sky.clock = "solar";
    if (hasSky(s)) {
      if (Number.isFinite(s.mc) && s.mc >= 0 && s.mc < 360) o.sky.mc = s.mc;
      o.sky.deg = s.deg.slice();
      if (
        Array.isArray(s.outer) &&
        s.outer.length === 3 &&
        s.outer.every((n) => Number.isFinite(n) && n >= 0 && n < 360)
      )
        o.sky.outer = s.outer.slice();
      if (Number.isFinite(s.asc) && s.asc >= 0 && s.asc <= 360)
        o.sky.asc = s.asc;
    }
  }
  return o;
}
function toPerson(p) {
  const x = normalize(p);
  return {
    bio: {
      id: x.id,
      name: x.name,
      ...(x.gender ? { gender: x.gender } : {}),
      habits: x.habits,
      depth: x.depth,
    },
    rows: x.rows,
    sky: x.sky,
  };
}
function restore(raw, existing) {
  if (
    raw?.format !== "duizhaobu-people-1" ||
    !Array.isArray(raw.items) ||
    !raw.items.length
  )
    throw Error(
      "请选择人物库备份文件。请从页顶“导入”选择工作台生成的 JSON 文件。",
    );
  const seen = new Set(existing.map((x) => x.id)),
    add = [];
  for (const it of raw.items) {
    const x = normalize(it);
    if (!seen.has(x.id)) {
      seen.add(x.id);
      add.push(x);
    }
  }
  return add;
}
let remote;
module.exports = {
  connect(store) {
    remote = store;
  },
  localPeople: list,
  list: () => (remote ? remote.list() : list()),
  remove: (id) => (remote ? remote.remove(id) : remove(id)),
  write: (items) => (remote ? remote.write(items) : write(items)),
  genders,
  create,
  normalize,
  toPerson,
  uid,
  restore,
};
