const assert = require("node:assert/strict");
const { analyze } = require("./astro-dialogue/scripts/cross.cjs");
const { entries, route, followups } = require("./insights.js");
const {
  normalize,
  workSamples,
  lenses,
} = require("./astro-dialogue/scripts/reading.cjs");
const vault = require("./profiles.js");
const a = require("./personal-demo.json"),
  pair = require("./pair-demo.json");
const read = (d) => analyze(d).reading;
const sample = read(a);
const chapter = (r, scene) => r.chapters.find((v) => v.scene === scene);
const blank = {
  mode: "person",
  scene: "全部",
  question: "想了解自己",
  people: [{ rows: Array.from({ length: 5 }, () => ({ basis: "" })) }],
};
function verify(d) {
  const { reading: r, markdown: m } = analyze(d);
  assert.doesNotMatch(m, /undefined|NaN|\[object Object\]|null/);
  for (const s of [
    r.title,
    r.lead,
    r.answer,
    ...r.notes.map((n) => n.body),
    ...r.chapters.flatMap((c) => [c.tryIt, ...c.body.map((n) => n.body)]),
  ].filter(Boolean))
    assert.ok(m.includes(s), s);
  return r;
}
assert.equal(sample.chapters.length, 5);
assert.match(sample.title, /自己的时间/);
assert.match(sample.lead, /修改和验收/);
const goal = read({ ...a, depth: [0, 0, 0, 1] });
assert.notEqual(goal.title, sample.title);
assert.deepEqual(chapter(goal, "恋爱"), chapter(sample, "恋爱"));
assert.notDeepEqual(chapter(goal, "未来"), chapter(sample, "未来"));
assert.notEqual(read({ ...a, depth: [0, 1, 0, 2] }).title, sample.title);
assert.notDeepEqual(
  chapter(sample, "恋爱"),
  chapter(read({ ...a, depth: [0, 0, 3, 2] }), "恋爱"),
);
for (const { scene } of sample.chapters) {
  const r = verify({ ...a, scene });
  assert.deepEqual(
    r.chapters.map((c) => c.scene),
    [scene],
  );
}
const seen = new Set();
for (let m = 0; m < 4; m++)
  for (let s = 0; s < 4; s++)
    for (let f = 0; f < 4; f++)
      for (let l = 0; l < 4; l++) {
        const r = verify({ ...blank, depth: [m, s, l, f] });
        assert.equal(r.inputs.length, 4);
        seen.add(r.title);
      }
assert.equal(seen.size, 16);
const variants = new Set();
for (let x = 0; x < 3; x++)
  for (let y = 0; y < 3; y++) {
    const r = verify({ ...a, depth: [], habits: [x, y, -1] });
    variants.add(r.title);
  }
assert.equal(variants.size, 9);
assert.deepEqual(normalize([-1, 1, "2", 10]), [-1, 1, -1, -1]);
assert.deepEqual(
  vault.toPerson({ name: "甲", rows: blank.people[0].rows }).bio.depth,
  [-1, -1, -1, -1],
);
assert.deepEqual(
  vault.toPerson({ ...a.people[0].bio, rows: a.people[0].rows }).bio.depth,
  [0, 0, 0, 2],
);
const incomplete = verify({ ...blank, habits: [-1, 2] });
assert.deepEqual(incomplete.inputs, ["想好再回复"]);
assert.match(chapter(incomplete, "恋爱").body[0].body, /还不知道/);
assert.doesNotMatch(JSON.stringify(incomplete), /ISTJ|最想保住自己的时间/);
const western = structuredClone(blank);
western.people[0].rows[0] = a.people[0].rows[0];
assert.deepEqual(verify(western).inputs, ["水星摩羯座", "月亮天蝎座"]);
assert.equal(workSamples.length, 34);
for (let i = 0; i < 34; i++) {
  const d = structuredClone(blank);
  d.people[0].rows[4].basis = "〔CS-" + String(i + 1).padStart(2, "0") + "〕";
  const c = chapter(verify(d), "职场");
  assert.ok(c.body.some((b) => b.body.includes(workSamples[i])));
}
assert.equal(entries.length, lenses.length);
assert.equal(entries.length, followups.length);
for (const [i, e] of entries.entries()) {
  for (const branch of [0, 1]) {
    const d = {
      ...a,
      mode: "ask",
      auto: true,
      question: e[2],
      scene: e[1],
      branch,
    };
    const r = verify(d);
    assert.equal(r.title, lenses[i][0]);
    assert.equal(analyze(d).action, followups[i][branch]);
    if (i >= 15) assert.notEqual(r.answer, e[3]);
  }
}
assert.equal(route("我适合什么工作"), entries[18]);
assert.equal(route("别人怎么看我"), entries[19]);
assert.equal(route("我适合什么样的人"), entries[17]);
assert.equal(route("我能靠什么赚钱"), entries[15]);
assert.notEqual(route("我在开会时被打断"), require("./insights").safety);
assert.doesNotMatch(
  JSON.stringify(read({ ...a, scene: "恋爱" })),
  /工期|开会|改方向/,
);
assert.throws(() => read({ ...pair, joint_consent: false }), /同意/);
for (const direction of [false, true]) {
  const d = structuredClone(pair);
  if (direction) {
    d.people.reverse();
    delete d.habits;
    [d.ab, d.ba] = [d.ba, d.ab];
  }
  const r = verify(d);
  assert.match(r.lead, /阿明越想靠聊天放松，小雨就越难安静/);
  assert.match(
    r.notes.find((v) => v.label === "小雨 → 阿明").body,
    /阿明更在意“情绪被接住”/,
  );
  assert.match(
    r.notes.find((v) => v.label === "阿明 → 小雨").body,
    /小雨更在意“说到做到”/,
  );
}
for (const d of [a, pair, { ...blank, mode: "ask", scene: "职场" }]) {
  const x = analyze({ ...d, context: "出现家暴" });
  assert.ok(x.reading.urgent);
  assert.doesNotMatch(x.markdown, /收入|恋爱|水星|对照/);
}
console.log(
  "Depth checks passed for 256 answer combinations, 9 habit pairs, 34 work samples, 5 scopes, 40 branches, partial and old records, mutual consent, both directions and safety.",
);

const { chartCard } = require("./astro-dialogue/scripts/reading.cjs");
assert.equal(chartCard("七杀", 1).id, "SS07");
assert.equal(chartCard("七杀", 2).id, "ZX13");
const legacy = structuredClone(blank);
legacy.people[0].rows[1].basis = "七杀〔SS07〕";
legacy.people[0].rows[2].basis = "命宫〔ZG01〕七杀〔SS07〕";
assert.match(verify(legacy).lead, /七杀在紫微/);
assert.match(verify(legacy).origin, /紫微.*七杀/);
assert.equal(analyze(legacy).reports[0].lines[1].basis, "七杀〔SS07〕");
assert.equal(
  vault.normalize({ name: "示例", rows: legacy.people[0].rows }).rows[2].basis,
  "命宫〔ZG01〕七杀〔ZX13〕",
);
