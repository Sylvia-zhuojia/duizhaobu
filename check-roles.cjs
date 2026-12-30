const assert = require("node:assert/strict");
const { guides } = require("./astro-dialogue/scripts/role-guides.cjs");
const { lens, toText, general } = require("./pair-map");

const expected = {
  领导: ["下属", "上级"],
  下属: ["上级", "下属"],
  父母: ["子女", "家长"],
  子女: ["家长", "子女"],
  同事: null,
  家庭: null,
  朋友: null,
  职场: null,
};
const labels = ["甲", "乙"];
const chooser = require("./relation-ui");
assert.deepEqual(
  Object.keys(chooser.perspectives).sort(),
  Object.keys(chooser.kinds).sort(),
);
for (const relation of Object.keys(chooser.kinds)) {
  assert.equal(chooser.reverse(chooser.reverse(relation)), relation);
  assert.deepEqual(
    chooser.roles(chooser.reverse(relation)),
    chooser.roles(relation).slice().reverse(),
  );
  const prompt = chooser.preview(relation, ["<甲>", "乙"]);
  assert(prompt.includes(chooser.perspectives[relation]));
  assert(!prompt.includes("<甲>") && prompt.includes("&lt;甲&gt;"));
  assert.equal(
    (chooser.choices("role", relation).match(/ checked/g) || []).length,
    1,
  );
}
assert(!chooser.preview("", labels).includes("undefined"));
const titles = new Set(),
  scenarios = new Set();
assert.deepEqual(Object.keys(guides).sort(), Object.keys(expected).sort());
for (const [relation, roles] of Object.entries(expected)) {
  const { title, lead, topics } = guides[relation];
  assert(title && lead, relation);
  assert(topics.length >= 4 && topics.length <= 6, relation);
  assert.equal(new Set(topics.map((t) => t.tag)).size, topics.length, relation);
  const html = lens({ labels }, topics);
  const noCharts = { people: [{}, {}] };
  const comparison = { names: labels, relation, rows: [], matrix: [] };
  const read = general(noCharts, comparison);
  const text = general(noCharts, comparison, true);
  for (const t of topics) {
    const section = relation + "/" + t.tag;
    assert.match(t.tag, /^[\u4e00-\u9fa5]{2,4}$/, section);
    assert(!titles.has(t.title) && !scenarios.has(t.text), section);
    titles.add(t.title);
    scenarios.add(t.text);
    assert.equal(t.personal, false, section);
    assert.equal(t.fixedRoles, Boolean(roles), section);
    if (roles) assert.deepEqual(t.roles, roles, section);
    for (const pair of [t.roles, t.thoughts, t.words]) {
      assert.equal(pair.length, 2, section);
      assert(
        pair.every((v) => typeof v === "string" && v.trim()),
        section,
      );
      assert.notEqual(pair[0], pair[1], section);
    }
    const md = toText(t, labels).join("\n");
    assert.equal(md.includes("角色可互换"), !roles, section);
    for (const value of [
      t.title,
      t.text,
      t.risk,
      t.alternative,
      t.review,
      t.basis,
      ...t.roles,
      ...t.thoughts,
      ...t.words,
    ]) {
      assert(
        value && html.includes(value) && md.includes(value),
        section + " missing " + value,
      );
      assert(
        read.includes(value) && text.includes(value),
        section + " not in report",
      );
      assert.doesNotMatch(
        value,
        /undefined|[?？]|星座配对|恋爱|情侣|婚配/,
        section,
      );
    }
    assert.match(t.basis, /情境推演/, section);
  }
  assert(!read.includes("角色可互换") || !roles, relation);
}
console.log(
  "Role-specific reports OK: " +
    Object.keys(guides).length +
    " relations, " +
    titles.size +
    " distinct scenarios, HTML and Markdown checked with no birth charts.",
);
