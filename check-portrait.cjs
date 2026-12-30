const assert = require("node:assert/strict");
const { analyze } = require("./astro-dialogue/scripts/cross.cjs");
const materials = require("./materials");
const { parts, standalone } = require("./book");
const seed = structuredClone(require("./personal-demo.json"));
delete seed.habits;
delete seed.depth;
delete seed.people[0].bio;
seed.people[0].rows[3].basis = "自估 · ENFP〔MB-ENFP〕";
seed.people[0].rows[4].basis = "";
const a = analyze(seed);
assert(a.reading.cold);
assert.deepEqual(a.reading.mismatch, []);
assert.deepEqual(
  parts(a).map((b) => b[0]),
  ["西方星盘", "八字", "紫微斗数", "生辰与排盘", "交叉验证"],
);
assert.match(JSON.stringify(a.reading.sources), /盖洛普","未提供/);
assert.doesNotMatch(JSON.stringify(a.reading.chapters), /ENFP/);
const extra = structuredClone(seed);
const hidden = {
  name: "隐藏姓名",
  city: "隐藏城市",
  occupation: "隐藏职业",
  note: "隐藏备注",
  group: "隐藏分组",
  history: "隐藏聊天",
};
Object.assign(extra, hidden);
Object.assign(extra.people[0], hidden, { bio: hidden });
Object.assign(extra.people[0].sky, hidden);
extra.people[0].rows[0].extra = hidden;
assert.deepEqual(analyze(extra).reading, a.reading);
assert.deepEqual(materials(extra, analyze(extra)), materials(seed, a));
assert.doesNotMatch(
  JSON.stringify(materials(extra, analyze(extra))),
  /隐藏|ENFP/,
);
const remove = structuredClone(seed);
remove.people[0].rows[3].basis = "";
const b = analyze(remove);
for (const k of ["title", "lead", "origin", "notes", "chapters", "advice"])
  assert.deepEqual(a.reading[k], b.reading[k]);
assert.deepEqual(a.reports[0].matches, b.reports[0].matches);
const different = structuredClone(remove);
different.people[0].sky.deg[1] = 5;
different.people[0].rows[0].basis = "月亮白羊座〔MO01〕、水星摩羯座〔ME10〕";
const diff = analyze(different);
assert.notEqual(a.reading.lead, diff.reading.lead);
assert.notDeepEqual(a.reading.chapters[1], diff.reading.chapters[1]);
const stars = structuredClone(remove);
stars.people[0].sky.palaces[0] = "七杀";
stars.people[0].rows[2].basis = "命宫〔ZG01〕七杀〔ZX13〕";
assert.match(
  JSON.stringify(analyze(stars).reading.chapters[0].body),
  /紫微 · 命宫 · 七杀/,
);
const conflict = structuredClone(remove);
conflict.people[0].sky.deg[1] = 5;
conflict.people[0].sky.pillars[3] = "乙亥";
conflict.people[0].sky.palaces[1] = "天府";
const x = analyze(conflict).reading;
assert.deepEqual(analyze(conflict).reports[0].matches, []);
assert.deepEqual(x.mismatch, ["月亮", "四柱", "官禄"]);
assert.doesNotMatch(
  JSON.stringify(x.chapters.map((c) => c.body)),
  /天蝎座|戊午日|巨门|偏印/,
);
assert.deepEqual(analyze(seed).reading, a.reading);
for (const scene of ["恋爱", "家庭", "职场", "个人", "未来"]) {
  const r = analyze({ ...seed, scene });
  assert.equal(r.reading.chapters.length, 1);
  assert.equal(r.reading.chapters[0].scene, scene);
  const html = standalone(r, "<测试>", "");
  assert.doesNotMatch(html, /<测试>|undefined|NaN/);
}
const blank = structuredClone(seed);
delete blank.people[0].sky;
for (let i = 0; i < 3; i++) blank.people[0].rows[i].basis = "";
assert.match(analyze(blank).reading.title, /待确认/);
assert.doesNotMatch(
  JSON.stringify(analyze(blank).reading.chapters),
  /ENFP|机会与个人动机/,
);
const book = structuredClone(require("./pair-demo.json"));
assert.equal(materials(book, analyze(book)).人物.length, 2);
assert.throws(() => materials({ ...book, joint_consent: false }, a));
console.log(
  "Portrait checks passed for fresh profiles, private metadata, guesses, empty results, switched data, divergent charts, five scopes, handoff and consent.",
);

const { localCopies } = require("./local-copy.cjs");
const localSeed = structuredClone(seed);
localSeed.demo = false;
const pack = {
  title: "主盘",
  record: localSeed,
  notes: {
    个人: [{ label: "本地专属验证", body: "只限这个档案", source: "核对" }],
  },
  appendix: [],
};
const fixture = '<title>工作台</title><script>const DB={"demo":true};</script>';
const local = localCopies(fixture, [pack], "../local/dashboard.html");
assert(!local.personal.includes("accountUrl"));
const connected = localCopies(
  fixture,
  [pack],
  "../local/dashboard.html",
  "https://cloud.test/",
);
assert(connected.personal.includes('"accountUrl":"https://cloud.test"'));
assert(!connected.launcher.includes(localSeed.name));
for (const url of [
  "http://cloud.test",
  "https://cloud.test/?id=1",
  "https://name@cloud.test",
])
  assert.throws(() =>
    localCopies(fixture, [pack], "../local/dashboard.html", url),
  );
assert(!local.launcher.includes("本地专属验证"));
assert(!local.launcher.includes(localSeed.name));
assert(local.personal.includes("本地专属验证"));
const edition = require("./book").addNotes(analyze(localSeed), pack);
assert(edition.markdown.includes("本地专属验证"));
assert(standalone(edition, "本机示例", "").includes("只限这个档案"));
assert(!analyze(localSeed).markdown.includes("本地专属验证"));
assert.throws(() =>
  localCopies(
    fixture,
    [{ ...pack, record: { ...localSeed, demo: true } }],
    "../local/dashboard.html",
  ),
);

// An explicitly permitted second profile belongs only in the private copy.
const guest = structuredClone(localSeed);
guest.other = true;
guest.people[0].bio = { id: "guest-test", name: guest.name };
const guestPack = {
  title: "附加读本",
  record: guest,
  profile: {
    id: "guest-test",
    name: guest.name,
    other: true,
    rows: guest.people[0].rows,
  },
};
const buildGuest = () =>
  localCopies(fixture, [pack, guestPack], "../local/dashboard.html");
guest.consent = false;
assert.throws(buildGuest);
guest.consent = true;
assert(!buildGuest().launcher.includes("guest-test"));
assert(buildGuest().personal.includes("guest-test"));
guestPack.profile.id = "different-profile";
assert.throws(buildGuest);

const { revise, savedClaims } = require("./feedback");
const demo = require("./personal-demo.json");
for (const record of [seed, demo, blank]) {
  for (const scene of ["全部", "恋爱", "家庭", "职场", "个人", "未来"]) {
    const clean = analyze({ ...record, scene });
    assert.doesNotMatch(clean.markdown, /[？?]|undefined|NaN/);
    assert.doesNotMatch(
      parts(clean)
        .map((b) => b[1])
        .join(""),
      /？|请本人分别判断/,
    );
  }
}
for (const [i, code] of [
  [1, "SS08"],
  [2, "ZX13"],
  [2, "ZG01"],
]) {
  const one = structuredClone(blank);
  one.people[0].rows[i].basis = "〔" + code + "〕";
  assert.doesNotMatch(analyze(one).markdown, /？/);
}
const original = revise(analyze(seed));
const key = original.claims[0].key;
const note = "只在周末适用 <虚构>";
for (const vote of ["符合", "部分符合", "不符合"]) {
  const f = [{ key, note, vote }];
  const changed = revise(analyze(seed), f);
  assert.deepEqual(savedClaims(changed), f);
  assert.match(changed.markdown, /只在周末适用/);
  assert(!standalone(changed, "甲", "").includes("<虚构>"));
  assert(standalone(changed, "甲", "").includes("只在周末适用"));
  assert.equal(materials(seed, changed).读后反馈[0].反馈, vote);
  assert.deepEqual(changed.reading.sources, original.reading.sources);
  if (vote !== "符合")
    assert(!changed.markdown.includes(original.reading.lead));
  assert.deepEqual(revise(analyze(different), f).reading, diff.reading);
  assert.deepEqual(revise(analyze(seed), []).reading, original.reading);
}
const firstPass = revise(edition);
const custom = firstPass.claims.find((c) => c.label === "本地专属验证");
const revised = revise(require("./book").addNotes(analyze(localSeed), pack), [
  { key: custom.key, vote: "不符合", note: "" },
]);
assert(!revised.markdown.includes("只限这个档案"));
assert(!standalone(revised, "测试", "").includes("本地专属验证"));
assert.equal(pack.notes.个人[0].body, "只限这个档案");
console.log(
  "Declarative reports, scoped corrections, undo, exports and original sources OK",
);

const atlasDemo = structuredClone(seed);
atlasDemo.people[0].sky.outer = [312, 305, 254];
const charts = analyze(atlasDemo);
const [west, ba, zi] = charts.reading.atlas.sections;
assert.equal(west.chart.houses.length, 12);
assert.equal(west.chart.points.length, 12);
assert.equal(a.reading.atlas.sections[0].chart.points.length, 9);
assert.equal(ba.chart.pillars.length, 4);
assert.equal(
  ba.chart.count.reduce((n, t) => n + t[1], 0),
  8,
);
assert.equal(zi.chart.ps.length, 12);
assert.equal(zi.entries.filter((e) => e.group === "生年四化").length, 4);
assert.equal(
  new Set(west.chart.arcs.map((e) => e.i + "-" + e.j)).size,
  west.chart.arcs.length,
);
assert(west.chart.arcs.every((e) => e.delta <= 3 && e.i < e.j && e.i < 10));
assert(!x.atlas.sections.some((t) => t.key === "bazi"));
assert(
  !x.atlas.sections
    .find((t) => t.key === "west")
    .entries.some((t) => t.id === "p1"),
);
const noTime = structuredClone(atlasDemo);
delete noTime.people[0].sky.asc;
delete noTime.people[0].sky.time;
const reduced = analyze(noTime).reading.atlas;
assert(!reduced.sections[0].chart.houses.length);
assert.equal(reduced.sections.at(-1).chart.ps.length, 5);
const htmlCharts = standalone(charts, "合成示例", "");
for (const [, target] of htmlCharts.matchAll(/href="#(atlas-[^"]+)"/g))
  assert(htmlCharts.includes('id="' + target + '"'), target);
// Highlighted lines must use exactly the same endpoints as the calculated chart.
assert.deepEqual(
  Array.from(htmlCharts.matchAll(/data-points="(\d+) (\d+)"/g), (m) => [
    +m[1],
    +m[2],
  ]),
  west.chart.arcs.map(({ i, j }) => [i, j]),
);
assert.equal((htmlCharts.match(/class="houseBand"/g) || []).length, 12);
const editedClaim = revise(charts).claims.find(
  (v) => v.anchor === "#atlas-west-p2",
);
const edited = revise(analyze(atlasDemo), [
  { key: editedClaim.key, vote: "部分符合", note: "口头表达时才适用" },
]);
assert.match(edited.markdown, /口头表达时才适用/);
assert(!edited.markdown.includes(editedClaim.body));
assert.match(standalone(edited, "测试", ""), /口头表达时才适用/);
console.log(
  "Chart tabs, ten-body overlays, houses, four pillars, twelve palaces, reduced inputs, deep links and feedback OK.",
);

const headings = [
  "解析",
  "情感",
  "事业",
  "金钱",
  "家庭",
  "健康",
  "未来",
  "建议",
];
const compare = a.reading.comparison;
const nav = parts(a)
  .at(-1)[1]
  .match(/<nav class="cxNav"[^>]*>(.*?)<\/nav>/s)[1];
assert.deepEqual(
  Array.from(nav.matchAll(/<a [^>]*>(.*?)<\/a>/g), (m) => m[1]),
  headings,
);
assert.deepEqual(
  compare.rows.map((t) => t.title),
  headings.slice(0, -1),
);
assert.deepEqual(
  compare.states.map((t) => t.used),
  [true, true, true, false, false],
);
assert.equal(compare.rows.flatMap((t) => t.evidence).length, 21);
assert(!JSON.stringify(compare.rows).includes("ENFP"));
assert.match(compare.rows.find((t) => t.title === "健康").body, /不能诊断疾病/);
assert.deepEqual(
  a.reading.atlas.sections.map((s) => s.deep.length),
  [3, 2, 3],
);
assert(!analyze(blank).reading.comparison.rows.length);
assert(!x.comparison.rows.length);
assert.notDeepEqual(compare.rows[1], diff.reading.comparison.rows[1]);
const withTests = analyze(demo);
assert.deepEqual(
  withTests.reading.comparison.rows[0].evidence.map((e) => e.name),
  ["西方星盘", "八字", "紫微斗数", "MBTI", "盖洛普"],
);
for (const o of [a, withTests, edition, analyze(noTime)]) {
  const html = standalone(o, "样本", "");
  const md = o.markdown.split("## 交叉验证");
  assert.equal(md.length, 2);
  assert(md[0].includes("## 生辰与排盘"));
  for (const row of o.reading.comparison.rows) {
    assert(row.action && row.example && row.limit);
    assert(md[1].includes("### " + row.title));
    for (const e of row.evidence)
      for (const id of e.targets || [])
        assert(html.includes('id="' + id + '"'), id);
  }
  assert(!html.includes('id="undefined"'));
}
assert.equal(edited.reading.comparison.rows.length, 7);
assert(edited.reading.comparison.rows[0].revised);
assert(!edited.markdown.includes(compare.rows[0].action));
assert(
  !edited.reading.atlas.sections[0].deep.some((d) => d.refs.includes("p2")),
);
const emotion = original.claims.find((t) => t.anchor === "#topic1");
const corrected = revise(analyze(seed), [
  { key: emotion.key, vote: "不符合", note: "修订后的关系记录" },
]);
assert(corrected.markdown.includes("修订后的关系记录"));
assert(!corrected.markdown.includes(compare.rows[1].example));
assert(!standalone(corrected, "甲", "").includes(compare.rows[1].action));
console.log(
  "Life chapters, comparison sources, guess exclusion, corrections and coordinated exports OK.",
);

for (const o of [a, withTests]) {
  const report = parts(o).at(-1)[1];
  for (const row of o.reading.comparison.rows) {
    const example = report.indexOf(row.example);
    assert(example > 0);
    const markers = report.indexOf(
      'class="cxSources"',
      report.indexOf('id="' + row.id + '"'),
    );
    assert(markers > example);
    assert(
      o.markdown.indexOf(row.example) <
        o.markdown.indexOf(
          row.evidence[0].text,
          o.markdown.indexOf("**" + row.label + "**"),
        ),
    );
  }
  assert.doesNotMatch(
    o.markdown,
    /这条解读的适用边界|前一条用来理解|另一条可以留到|把说话方式和做决定的标准拆开/,
  );
}
assert.match(withTests.markdown, /你以为交草稿就行/);
assert.match(withTests.markdown, /五行是传统分类/);
console.log(
  "Plain examples precede the technical references in both report formats.",
);

// Printed and interactive readers should see an explanation directly beneath each heading.
for (const result of [a, withTests]) {
  const report = parts(result).at(-1)[1];
  for (const r of result.reading.comparison.rows) {
    assert(!r.label.includes("举个例子"));
    assert(r.body.trim() && r.body !== r.label);
    assert(report.includes(`<h3>${r.label}</h3><p>${r.body}</p>`));
    assert(result.markdown.includes("**" + r.label + "**\n\n" + r.body));
  }
  for (const sec of result.reading.atlas.sections) {
    for (const e of [sec.summary, ...sec.entries, ...sec.deep])
      assert(e.body.trim() && e.body !== e.label);
  }
}
console.log(
  "All interpretation headings have explanations in the workbench and exported report.",
);
