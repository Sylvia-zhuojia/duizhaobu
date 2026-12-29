// Local two-person comparison. Source positions are rounded by chart.py to six decimals.
const bodies = ["太阳", "月亮", "水星", "金星", "火星", "木星", "土星"];
const signs =
  "白羊 金牛 双子 巨蟹 狮子 处女 天秤 天蝎 射手 摩羯 水瓶 双鱼".split(" ");
const aspects = { 0: "合相", 60: "六合", 90: "刑相", 120: "拱相", 180: "对冲" };
const houseTopics = [
  "第一印象",
  "资源",
  "日常交流",
  "家庭",
  "玩乐",
  "工作习惯",
  "一对一关系",
  "共同资源",
  "求知",
  "事业",
  "朋友圈",
  "独处",
];
const palaces = ["命宫", "官禄", "夫妻", "田宅", "迁移"];
const habitNames = [
  ["先列计划", "边做边调整", "先和人讨论"],
  ["直接说想法", "先听对方说", "想好再回复"],
  ["独处一会儿", "有人陪我聊", "换个环境走走"],
];
const valid = (x) => Number.isFinite(x) && x >= 0 && x <= 360;
function capture(c, plan, z, w) {
  const sky = {
    time: c.东八区,
    lunar: c.农历,
    day: plan.日界,
    leap: z.闰法,
    pillars: plan.四柱.map((t) => t.干支),
    palaces: palaces.map(
      (t) =>
        z.十二宫
          .find((p) => p.宫 === t)
          .主.map((v) => v.split("·")[0])
          .join("、") || "无主星",
    ),
  };
  if (w?.模式 === "精确时刻" && w.位置) {
    const dt = new Date(new Date(w.UTC).getTime() + 8 * 3600e3);
    if (
      !Number.isFinite(dt.getTime()) ||
      dt.toISOString().slice(0, 19).replace("T", " ") !== c.东八区
    )
      throw Error("东西方盘的时间不一致，请重新生成综合盘。");
    sky.deg = bodies.map((n) => w.位置[n]?.黄经);
    if (!sky.deg.every(valid)) throw Error("综合盘缺少完整的七曜位置。");
    const outer = ["天王星", "海王星", "冥王星"].map(
      (n) => w.外行星?.[n]?.黄经,
    );
    if (outer.every((v) => valid(v) && v < 360)) sky.outer = outer;
    if (valid(w.上升?.黄经)) sky.asc = w.上升.黄经;
    if (valid(w.天顶?.黄经)) sky.mc = w.天顶.黄经;
  }
  return sky;
}
function hasSky(s) {
  return Array.isArray(s?.deg) && s.deg.length === 7 && s.deg.every(valid);
}
function wheel(a, b) {
  if (!hasSky(a) || !hasSky(b)) return null;
  const arcs = [];
  a.deg.forEach((x, i) =>
    b.deg.forEach((y, j) => {
      const angle = Math.abs(((x - y + 540) % 360) - 180);
      const near = [0, 60, 90, 120, 180].find((n) => Math.abs(n - angle) <= 3);
      if (near !== undefined)
        arcs.push({ i, j, near, angle, offset: Math.abs(near - angle) });
    }),
  );
  arcs.sort((x, y) => x.offset - y.offset || x.i - y.i || x.j - y.j);
  const overlay = (s, t) =>
    valid(t.asc)
      ? s.deg.map(
          (x) => ((Math.floor(x / 30) - Math.floor(t.asc / 30) + 12) % 12) + 1,
        )
      : null;
  return { arcs, ab: overlay(a, b), ba: overlay(b, a) };
}
function branch(a, b) {
  const pair = a + b,
    rev = b + a;
  if (a === b) return "同支";
  for (const [key, base] of [
    ["六合", "子丑 寅亥 卯戌 辰酉 巳申 午未"],
    ["相冲", "子午 丑未 寅申 卯酉 辰戌 巳亥"],
    ["相害", "子未 丑午 寅巳 卯辰 申亥 酉戌"],
  ])
    if (base.split(" ").some((x) => x === pair || x === rev)) return key;
  return "未见上述关系";
}
const clean = (s) => (typeof s === "string" ? s.trim() : "");
const ids = (p, i, prefix) => [
  ...new Set(
    [...clean(p.rows?.[i]?.basis).matchAll(/〔([A-Z0-9-]+)〕/g)]
      .map((m) => m[1])
      .filter((v) => v.startsWith(prefix)),
  ),
];
function compare(d) {
  if (d.people?.length !== 2 || d.joint_consent !== true)
    throw Error("合盘需要两人分别同意。");
  const [a, b] = d.people;
  if (a.bio?.id && a.bio.id === b.bio?.id) throw Error("请选两位不同的人。");
  const names = [
    clean(a.bio?.name) || clean(d.name) || "A",
    clean(b.bio?.name) || "B",
  ];
  const [x, y] = [a.sky, b.sky],
    western = wheel(x, y),
    rows = [],
    points = [];
  const habits = [d.habits || a.bio?.habits, b.bio?.habits];
  for (let i = 0; i < 3; i++) {
    const v = habits.map((h) => habitNames[i][h?.[i]] || "未填");
    if (v.includes("未填")) continue;
    const same = v[0] === v[1],
      key = ["做事开头", "有分歧时", "恢复精力"][i];
    const text = (
      same
        ? [
            "你们喜欢的开头方式相同。可以再约好谁负责收尾。",
            "你们处理分歧的习惯相似。各说一次自己的真实意见，避免以为对方和自己想的一样。",
            "放松方式相近。可以商量各自需要的时间，不要求每次都同步。",
          ]
        : [
            "一个人准备好时，另一个人可能还在找方向。先商量何时讨论，何时开始做。",
            "说话的快慢可能不同。给双方各留一次完整表达的机会，并约好何时再回应。",
            "休息的方式不同，不代表谁不在乎谁。先问“你现在需要陪伴，还是想自己待会儿？”",
          ]
    )[i];
    rows.push([key, ...v, same ? "相似" : "不同"]);
    points.push(text);
  }
  const mb = [a, b].map((p) =>
    /自估|猜测|不确定|应该是|未确认|暂定|可能是/.test(p.rows?.[3]?.basis)
      ? []
      : ids(p, 3, "MB-")
          .map((t) => t.slice(3))
          .filter((t) => /^[IE][SN][TF][JP]$/.test(t)),
  );
  if (mb.every((v) => v.length === 1)) {
    const diff = [
      "怎样恢复精力",
      "习惯先看细节还是可能性",
      "决策时怎么权衡",
      "偏好先定计划还是留余地",
    ].filter((s, i) => mb[0][0][i] !== mb[1][0][i]);
    rows.push([
      "MBTI",
      mb[0][0],
      mb[1][0],
      diff.length
        ? "可以聊聊" + diff.join("、")
        : "自报类型相同，仍要核对个人偏好",
    ]);
  } else if (mb.some((v) => v.length > 1))
    points.push("同一人有多个 MBTI 类型，请先确认本次使用哪一份报告。");
  const strengths = [a, b].map((p) =>
    ids(p, 4, "CS-").filter((v) => /^CS-(0[1-9]|[12]\d|3[0-4])$/.test(v)),
  );
  if (strengths.every((s) => s.length)) {
    const titles = Object.fromEntries(
      require("../references/cards.json")
        .cards.filter((c) => c.id.startsWith("CS-"))
        .map((c) => [c.id, c.title.split(" ")[0]]),
    );
    const common = strengths[0]
      .filter((t) => strengths[1].includes(t))
      .map((v) => titles[v]);
    rows.push([
      "盖洛普",
      ...strengths.map((s) => s.map((t) => titles[t]).join("、")),
      common.length ? "都选了" + common.join("、") : "已填主题没有重合",
    ]);
    if (common.length)
      points.push(
        "两人都选了“" +
          common[0] +
          "”。请各举一次实际用到它的例子，看看做法是否相同。",
      );
  }
  const east = [x, y].every(
    (s) =>
      Array.isArray(s?.pillars) &&
      s.pillars.length === 4 &&
      s.pillars.every(
        (t) =>
          typeof t === "string" &&
          /^[甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥]$/.test(t),
      ),
  );
  const purple = [x, y].every(
    (s) =>
      Array.isArray(s?.palaces) &&
      s.palaces.length === 5 &&
      s.palaces.every((t) => typeof t === "string"),
  );
  const bazi = east
    ? ["年", "月", "日", "时"].map((v, i) => [
        v + "柱",
        x.pillars[i],
        y.pillars[i],
        branch(x.pillars[i][1], y.pillars[i][1]),
      ])
    : [];
  const zi = purple
    ? palaces.map((p, i) => [
        p,
        x.palaces[i],
        y.palaces[i],
        ["自我定位", "工作分工", "相处约定", "共同空间", "环境变化"][i],
      ])
    : [];
  const { kinds, directions } = require("./relations.cjs");
  const relation = Object.hasOwn(kinds, d.relation) ? d.relation : "朋友";
  const task =
    directions[relation]?.[4] ||
    {
      恋爱: "各写下累的时候最希望对方做的一件事，先交换答案，再商量下一次怎么试。",
      职场: "选一次合作，先各说一遍交付标准、最终负责人和反馈时间。交付后看看少了哪些误解。",
      家庭: "拿一件重复的家务举例，把安排、提醒和收尾都算进去，商量怎样分担一周。",
      朋友: "下次约见面时，一个人提议，另一个人说清可以接受的时间和安排，看看是否更容易约成。",
    }[relation];
  const missing = [];
  if (!western)
    missing.push(
      [!hasSky(x) ? "A" : "", !hasSky(y) ? "B" : ""]
        .filter(Boolean)
        .join(" 和 ") +
        " 缺少七曜位置。请分别导入带准确时间的综合盘，只有星座名字不能算夹角。",
    );
  if (!east || !purple)
    missing.push(
      "要对照完整四柱和紫微五宫，请为双方选择准确出生时刻并采用排盘结果。",
    );
  const md = [
    "## " + relation + " · 双人合盘",
    "A 是" + kinds[relation][3] + "，B 是" + kinds[relation][4] + "。",
    "A　" + names[0] + "　/　B　" + names[1],
    ...points,
  ];
  function table(title, rr) {
    if (rr.length) md.push("### " + title, ...rr.map((r) => r.join(" ｜ ")));
  }
  table("生活与测评 · A / B", rows);
  if (western) {
    md.push(
      "### 西方比较盘 · 七曜之间的角度",
      "地心热带黄道。检查 49 组，取 0°、60°、90°、120°、180° 上下 3°。共 " +
        western.arcs.length +
        " 组，不作合适度评分。",
    );
    for (const r of western.arcs)
      md.push(
        "A " +
          bodies[r.i] +
          " × B " +
          bodies[r.j] +
          "　" +
          aspects[r.near] +
          "　" +
          r.angle.toFixed(2) +
          "°　偏差 " +
          r.offset.toFixed(2) +
          "°",
      );
    for (const k of ["ab", "ba"])
      md.push(
        (k === "ab" ? "A 落入 B" : "B 落入 A") +
          "　" +
          (western[k]
            ? western[k].map((h, i) => bodies[i] + "第" + h + "宫").join("、")
            : "缺少接收方上升位置，无法计算整宫落点。"),
      );
  }
  const extra = require("./pair-depth.cjs");
  const matrix = western ? extra.matrix(bodies, x.deg, y.deg) : [];
  const mutual = east ? extra.east(x.pillars, y.pillars) : [];
  table(
    "七曜整座对照 · 每行是 A，每列是 B。只比较星座，不代表精确角度",
    matrix,
  );
  table("八字 · 只比较同一柱的地支", bazi);
  if (bazi.length)
    md.push(
      "看每一柱的第二个字。“合、冲、害”是传统分类，不能据此推断伤害或分离。",
    );
  table("双向十神 · 各以自己的日干为参照，仅作传统联想", mutual);
  table("紫微 · 分别看两人的五个宫位", zi);
  if (zi.length)
    md.push("最后一栏是可以聊的生活话题。无主星只表示这里没排到主星。");
  md.push(
    ...missing,
    "传统关系与星体角度只供提问，不能据此判断两人是否相爱、合适或一定发生什么。",
  );
  return {
    names,
    western,
    matrix,
    mutual,
    rows,
    points,
    bazi,
    zi,
    missing,
    task,
    relation,
    markdown: md.join("\n\n"),
  };
}
module.exports = {
  capture,
  hasSky,
  wheel,
  compare,
  bodies,
  signs,
  aspects,
  houseTopics,
  palaces,
  branch,
};
