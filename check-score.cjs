const assert = require("node:assert/strict");
const { render, bind, normalize, markdown } = require("./pair-score");
function input(relation = "恋爱", values = []) {
  return {
    relation,
    joint_consent: true,
    people: [{ bio: { name: "A <头像>" } }, { bio: { name: 'B & "原文"' } }],
    pairScore: { v: 1, relation, values },
  };
}
for (const rel of [
  "恋爱",
  "领导",
  "同事",
  "下属",
  "父母",
  "子女",
  "职场",
  "家庭",
  "朋友",
]) {
  const d = input(rel);
  const html = render(d);
  assert.equal(markdown(d), "");
  assert(!html.includes('class="psAxis"'));
  assert.equal(normalize(d.pairScore, rel), undefined);
  assert(html.includes("A &lt;头像&gt;"));
  assert(html.includes("B &amp; &quot;原文&quot;"));
  assert.equal((html.match(/aria-pressed="true"/g) || []).length, 10);
  assert.equal((html.match(/class="psItem"/g) || []).length, 5);
  assert.equal((html.match(/<strong>—/g) || []).length, 3);
  const full = input(
    rel,
    Array.from({ length: 5 }, () => [2, 2]),
  );
  assert.match(markdown(full), /双人 · 5\/5 项 · 100 分/);
  assert.match(render(full), /共同记录 5\/5 项/);
  assert(!render(full).includes("undefined"));
  assert(!markdown(full).includes("原文"));
}
assert.match(render(input("父母")), /A &lt;头像&gt; · 子女/);
assert.match(render(input("子女")), /A &lt;头像&gt; · 家长/);
assert.match(render(input("领导")), /A &lt;头像&gt; · 下属/);
assert.match(render(input("下属")), /A &lt;头像&gt; · 领导/);
assert.equal(render(input("toString")), "");
assert.equal(render({ ...input(), joint_consent: false }), "");
assert.equal(
  markdown({ ...input("同事", [[1, 2]]), joint_consent: false }),
  "",
);
const bad = input("同事", [
  [2, true],
  ["1", 8],
  {},
  [null, undefined],
  [1.5, -1],
  [2, 0],
]);
assert.deepEqual(normalize(bad.pairScore, "同事").values, [
  [2, null],
  [null, null],
  [null, null],
  [null, null],
  [null, null],
]);
assert.equal(normalize(bad.pairScore, "领导"), undefined);
assert.equal(normalize({ ...bad.pairScore, v: 2 }, "同事"), undefined);
assert.equal(markdown({ ...bad, relation: "领导" }), "");
const uneven = input("恋爱", [
  [0, 2],
  [0, 2],
  [0, 2],
  [null, 2],
  [2, null],
]);
const md = markdown(uneven);
const chart = render(uneven);
assert.equal((chart.match(/class="psAxis"/g) || []).length, 5);
assert.equal((chart.match(/差 2 次/g) || []).length, 3);
assert(chart.includes("仅 A") && chart.includes("仅 B"));
assert.equal(
  (render(input("恋爱", [[0, 0]])).match(/>AB<\/b>/g) || []).length,
  1,
);
assert.match(md, /双人 · 3\/5 项 · 50 分/);
assert.match(md, /A 视角 · 4\/5 项 · 25 分/);
assert.match(md, /B 视角 · 4\/5 项 · 100 分/);
assert.match(md, /先对照不同看法 · 倾听/);
const solo = markdown(input("恋爱", [[0], [0], [0]]));
assert.match(solo, /A 视角 · 3\/5 项 · 0 分/);
assert.match(solo, /双人 · 0\/5 项 · 不足/);
assert.match(
  markdown(
    input("恋爱", [
      [0, 0],
      [1, 1],
      [1, 1],
    ]),
  ),
  /双人 · 3\/5 项 · 33 分/,
);
assert.match(
  markdown(
    input("领导", [
      [1, 2],
      [2, 1],
      [0, null],
      [null, 0],
    ]),
  ),
  /双人 · 2\/5 项 · 不足/,
);

// Drive the delegated click handler without requiring a browser.
const nodes = {};
const root = {
  matches: () => true,
  contains: () => true,
  querySelector: (s) => (nodes[s] ??= {}),
};
const updates = [];
bind(root, input(), (v) => updates.push(v));
function click(id) {
  const btn = {
    dataset: { ps: id },
    getAttribute: () => "false",
    parentElement: { querySelectorAll: () => [btn] },
    setAttribute: (k, v) => assert.equal(v, "true"),
  };
  root.onclick({ target: { closest: () => btn } });
}
["0-0-2", "1-0-1", "2-0-0", "0-1-2", "1-1-1", "2-1-2"].forEach(click);
assert.equal(updates.length, 6);
assert.equal(updates[0].values[0][1], null);
assert.match(nodes[".psStatus"].textContent, /双人 67 分/);
assert.match(nodes[".psResult"].innerHTML, /先对照不同看法 · 分担/);
for (let i = 0; i < 3; i++)
  for (let k = 0; k < 2; k++) click(i + "-" + k + "-3");
assert.equal(updates.at(-1), undefined);
assert.equal(nodes[".psComparison"].innerHTML, "");
console.log(
  "Nine relationship scorecards, unknowns, common-item scoring, role direction, advice and clearing OK",
);
