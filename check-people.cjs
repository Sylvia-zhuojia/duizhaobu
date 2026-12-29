const assert = require("node:assert/strict");
const fs = require("node:fs");
const syn = require("./astro-dialogue/scripts/compare.cjs");
const vault = require("./profiles");
const full = require("./astro-dialogue/scripts/overview.cjs");
const { analyze } = require("./astro-dialogue/scripts/cross.cjs");
const a = require("./twin-combined.json"),
  ref = require("./twin-chart.json");
const cards = [
  ...require("./astro-dialogue/references/cards.json").cards,
  ...require("./astro-dialogue/references/cn/cards.json").cards,
];
const mark = (n) => {
  const c = cards.find((v) => v.title.split(" ")[0] === n || v.id === n);
  assert.ok(c, n);
  return c.title.split(" ")[0] + "〔" + c.id + "〕";
};
const sky = a.东方.map((c, i) =>
  syn.capture(c, c.方案[0], c.方案[0].紫微[0], a.西方.对象[i]),
);
for (const flip of [false, true]) {
  const o = syn.wheel(...(flip ? sky.slice().reverse() : sky));
  assert.equal(o.arcs.length, 10);
  assert.equal(o.arcs.length, Object.keys(ref.跨盘近角).length);
  for (const { i, j, near, angle, offset } of o.arcs) {
    const r =
      ref.跨盘近角[
        "A" + syn.bodies[flip ? j : i] + "·B" + syn.bodies[flip ? i : j]
      ];
    assert.equal(near, r.近角);
    assert.ok(
      Math.abs(angle - r.角距) < 0.00001 && Math.abs(offset - r.偏差) < 0.00001,
    );
  }
  assert.deepEqual(
    o.ab,
    syn.bodies.map((v) => ref[flip ? "B落A" : "A落B"][v]),
  );
  assert.deepEqual(
    o.ba,
    syn.bodies.map((v) => ref[flip ? "A落B" : "B落A"][v]),
  );
}
assert.equal(syn.wheel(sky[0], undefined), null);
assert.equal(syn.wheel({ ...sky[0], asc: null }, sky[1]).ba, null);
assert.throws(
  () =>
    syn.capture(
      a.东方[0],
      a.东方[0].方案[0],
      a.东方[0].方案[0].紫微[0],
      a.西方.对象[1],
    ),
  /时间不一致/,
);
const items = sky.map((s, i) => {
  const w = a.西方.对象[i],
    b = a.东方[i].方案[0].四柱;
  const rows = [
    ["水星", "月亮"].map((n) => mark(n + w.位置[n].星座 + "座")).join("、"),
    s.pillars.join(" ") + "，月干" + mark(b[1].天干十神),
    s.palaces
      .map(
        (n, k) =>
          mark(syn.palaces[k]) +
          (n === "无主星" ? n : n.split("、").map(mark).join("、")),
      )
      .join("，"),
    mark(i ? "MB-ENFP" : "MB-ISTJ"),
    [i ? "CS-15" : "CS-01", "CS-33"].map(mark).join(" "),
  ].map((basis) => ({ basis, why: "不应带入", status: "同向" }));
  return vault.normalize({
    id: i ? "demo-ming" : "demo-xiaoyu",
    name: i ? "示例·阿明" : "示例·小雨",
    city: i ? "上海" : "伦敦",
    birthday: s.time.slice(0, 10),
    group: "虚构练习",
    depth: i ? [2, 3, 1, 1] : [0, 0, 0, 2],
    updated: 1704100000000 - i,
    note: "虚构资料，只用于演示。",
    habits: i ? [2, 0, 1] : [0, 2, 0],
    rows,
    sky: s,
  });
});
const backup = { format: "duizhaobu-people-1", items };
const pair = {
  v2: true,
  mode: "ask",
  demo: true,
  finished: true,
  joined: true,
  joint_consent: true,
  scene: "恋爱",
  relation: "恋爱",
  question: "一个想先安静一会儿，一个想马上聊聊，怎么约好下一步？",
  people: items.map(vault.toPerson),
  habits: items[0].habits,
  ab: "小雨说需要独处半小时，阿明确认听到了。",
  ba: "阿明希望提前约好几点继续聊，小雨说可以。",
};
const all = {
  v2: true,
  mode: "person",
  name: items[0].name,
  scene: "全部",
  question: full.question,
  demo: true,
  finished: true,
  habits: items[0].habits,
  people: [vault.toPerson(items[0])],
};
const out = syn.compare(pair);
assert.equal(out.rows.length, 5);
assert.equal(out.bazi.length, 4);
assert.equal(out.zi.length, 5);
assert.match(out.rows[4][3], /责任/);
assert.ok(
  !JSON.stringify(pair).includes("虚构资料") &&
    !JSON.stringify(pair).includes("不应带入"),
);
assert.throws(() => analyze({ ...pair, joint_consent: false }), /同意/);
assert.throws(
  () => analyze({ ...pair, people: [pair.people[0], pair.people[0]] }),
  /不同/,
);
assert.equal(syn.compare({ ...pair, people: [{}, {}] }).missing.length, 2);
assert.deepEqual(
  analyze(all).reports[0].areas.map((v) => v.title),
  ["性格与优势", "工作与沟通", "亲密关系", "家庭相处", "未来选择"],
);
for (const [scene] of full.areas)
  assert.equal(analyze({ ...all, scene }).reports[0].areas.length, 0);
const big = {
  ...backup,
  items: Array.from({ length: 1000 }, (_, i) => ({
    ...items[i % 2],
    id: "test-id-" + i,
  })),
};
const many = vault.restore(big, []);
assert.equal(many.length, 1000);
assert.equal(vault.restore(big, many).length, 0);
assert.equal(
  vault.restore({ ...backup, items: [...items, ...items] }, []).length,
  2,
);
assert.throws(() =>
  vault.restore({ ...backup, items: [{ ...items[0], sky: {} }] }, []),
);
if (process.argv[2]) {
  const dir = process.argv[2];
  for (const [name, x] of Object.entries({
    两位虚构人物库: backup,
    双人合盘: pair,
    全部分析: all,
  })) {
    fs.writeFileSync(
      dir + "/" + name + ".json",
      JSON.stringify(x, null, 2) + "\n",
    );
    if (x.people)
      fs.writeFileSync(dir + "/" + name + ".md", analyze(x).markdown + "\n");
  }
}
console.log(
  "10 cross-chart aspects and 14 whole-sign placements agree in both directions with chart.py fixtures. Coverage includes five areas, individual scopes, 1000 profiles, deduplication, missing data, consent, same ID, private fields and mismatched times.",
);
{
  const duet = require("./pair-view");
  const people = ["profile-a", "profile-b"].map((id, i) => ({
    bio: { id, name: "示例" + i },
    rows: [{ basis: "示例" }],
  }));
  const record = {
    joined: true,
    relation: "恋爱",
    people,
    joint_consent: true,
  };
  const book = {
    ...record,
    mode: "示例",
    title: "私有样本",
    lead: "<示例>",
    chapters: [],
  };
  const stored = [{ pairStudy: book }];
  assert.equal(duet.find(record, stored), book);
  assert.equal(
    duet.find({ ...record, people: people.slice().reverse() }, stored),
    book,
  );
  for (const patch of [
    { relation: "朋友" },
    { relation: "职场" },
    { relation: "家庭" },
    { relation: undefined },
    { demo: true },
    { joint_consent: false },
    { people: [people[0], people[0]] },
  ])
    assert(!duet.find({ ...record, ...patch }, stored));
  assert(
    !duet.find(record, [{ pairStudy: { ...book, joint_consent: false } }]),
  );
  const altered = structuredClone(record);
  altered.people[0].rows[0].basis = "新的输入";
  assert(!duet.find(altered, stored));
  assert(!duet.view(book).includes("<示例>"));
  assert(duet.markdown(book).includes("情侣合盘"));
  assert.equal(new Set(Object.values(duet.types).map((v) => v[2])).size, 9);
}
{
  const { matrix, east } = require("./astro-dialogue/scripts/pair-depth.cjs");
  const names = ["日", "月"],
    a = [12, 72],
    b = [191, 14];
  const m = matrix(names, a, b),
    r = matrix(names, b, a);
  assert.equal(m[1][1], "对冲");
  assert.equal(m[1][2], "同座");
  assert.equal(m[2][1], r[1][2]);
  const c = east(["", "", "甲子"], ["", "", "壬申"]);
  assert.equal(c[0][2], "壬 · 偏印");
  assert.equal(c[1][2], "甲 · 食神");
}
{
  const pairMap = require("./pair-map");
  const sample = require("./pair-demo.json");
  const chart = require("./astro-dialogue/scripts/compare.cjs").compare(sample);
  const model = pairMap.model(sample.people, ["<img src=x>", "B"]);
  const grid = pairMap.matrix(chart.matrix, model);
  assert.equal((grid.match(/data-read=/g) || []).length, 49);
  assert(!grid.includes("<img"));
  assert.equal(pairMap.model([sample.people[0], {}], chart.names), undefined);
  assert.equal(pairMap.quick(undefined, [], "恋爱"), "");
  assert(!pairMap.quick(model, chart.matrix, "职场").includes("约会"));
  const romance = pairMap.quick(model, chart.matrix, "恋爱");
  assert.equal((romance.match(/class="duStory"/g) || []).length, 6);
  assert(!romance.includes("<img"));
  assert(!romance.includes("undefined"));
  assert.equal((pairMap.orbit(model).match(/<path /g) || []).length, 12);
}
{
  const pairMap = require("./pair-map"),
    sample = structuredClone(require("./pair-demo.json"));
  const compare = require("./astro-dialogue/scripts/compare.cjs").compare;
  for (const p of sample.people) delete p.sky;
  const noSky = compare(sample);
  const text = pairMap.general(sample, noSky, true);
  assert(text.includes("缺少完整双人星位"));
  assert(text.includes(noSky.names[0] + " · 想好再回复"));
  assert(text.includes(noSky.names[1] + " · 直接说想法"));
  assert.equal(text.match(/下一步怎么做/g).length, 9);
  assert.equal(text.match(/另一种可能/g).length, 9);
  assert(!/undefined|星盘对照/.test(text));
  for (const p of sample.people) p.bio.habits = [-1, -1, -1];
  delete sample.habits;
  const blank = pairMap.general(sample, compare(sample), true);
  assert(!blank.includes("两份资料"));
  assert(blank.includes("角色可互换"));
  const named = pairMap.lens(
    { labels: ["<test>", "B"] },
    require("./pair-dialogue").fromHabits(noSky.rows),
  );
  assert(!named.includes("<test>"));
}
{
  const rd = require("./relation-ui");
  const profiles = items.map((p) => ({
    ...p,
    context: "私有记录",
    pairScore: {},
    yes: "旧经历",
  }));
  assert.equal(Object.keys(rd.kinds).length, 9);
  for (const k of Object.keys(rd.kinds)) {
    const rec = rd.pairRecord(profiles, k, true);
    assert.equal(rd.reverse(rd.reverse(k)), k);
    assert.equal(syn.compare(rec).relation, k);
    assert.equal(analyze(rec).reports.length, 2);
    assert.equal(rec.scene, rd.scene(k));
    assert.equal(rec.context, "");
    assert.doesNotMatch(
      JSON.stringify(rec),
      /虚构资料|旧经历|私有记录|pairScore|不应带入/,
    );
    const swapped = rd.pairRecord([...profiles].reverse(), rd.reverse(k), true);
    assert.deepEqual(
      syn.compare(swapped).names,
      [...syn.compare(rec).names].reverse(),
    );
    assert.equal(rd.kinds[k][3], rd.kinds[swapped.relation][4]);
  }
  assert.throws(() => rd.pairRecord(profiles, "领导", false));
  assert.throws(() => rd.pairRecord([profiles[0], profiles[0]], "同事", true));
  assert.throws(() => rd.pairRecord(profiles, "", true));
}
{
  const field = require("./gender-field");
  assert.doesNotMatch(field.field("test"), /checked/);
  assert.equal(vault.normalize(items[0]).gender, undefined);
  for (const gender of [null, "", undefined, "不存在", true])
    assert.throws(() => vault.create({ ...items[0], gender }), /性别/);
  for (const gender of ["男", "女", "其他"]) {
    const p = vault.create({ ...items[0], gender });
    const [restored] = vault.restore(
      { format: "duizhaobu-people-1", items: [p] },
      [],
    );
    assert.equal(restored.gender, gender);
    assert.equal(vault.toPerson(restored).bio.gender, gender);
    const rec = require("./relation-ui").pairRecord(
      [restored, items[1]],
      "同事",
      true,
    );
    assert.equal(rec.people[0].bio.gender, gender);
    assert.equal(rec.people[1].bio.gender, undefined);
    assert(
      !JSON.stringify(require("./materials")(rec, analyze(rec))).includes(
        '"gender"',
      ),
    );
  }
}
