const assert = require("node:assert/strict");
const { plan, run } = require("./pair-ai");
function example(relation = "领导") {
  return {
    relation,
    input: JSON.stringify({
      relation,
      joint_consent: true,
      人物: [{ 代号: "A" }, { 代号: "B" }],
      context: "仅供测试",
    }),
  };
}
async function check() {
  const names = [
    "恋爱",
    "领导",
    "下属",
    "同事",
    "父母",
    "子女",
    "职场",
    "家庭",
    "朋友",
  ];
  assert.equal(new Set(names.map((x) => plan(x)[2].prompt)).size, 9);
  for (const relation of names) {
    const jobs = plan(relation);
    assert.equal(jobs.length, 3);
    assert(
      jobs.every((x) => x.name && x.prompt.includes("「" + relation + "」")),
    );
    assert.match(jobs[0].prompt, /从 A 的处境/);
    assert.match(jobs[1].prompt, /从 B 的处境/);
    assert.match(jobs[2].prompt, /本人陈述/);
  }
  assert(plan("父母")[0].prompt.includes("人物 B 是父母一方"));
  assert(plan("子女")[0].prompt.includes("人物 B 是子女"));
  assert(plan("领导")[0].prompt.includes("人物 B 是上级"));
  assert(plan("下属")[0].prompt.includes("人物 B 是下属"));
  const base = example(),
    seen = [],
    drafts = [],
    progress = [];
  const got = run({
    ...base,
    progress: (t) => progress.push(t),
    ask: (input, prompt) => {
      seen.push({ input, prompt });
      if (seen.length <= 2)
        return new Promise((resolve) => drafts.push(resolve));
      return "完整结果";
    },
  });
  assert.equal(seen.length, 2);
  assert.equal(seen[0].input, base.input);
  assert.equal(seen[1].input, base.input);
  drafts[1]("B 的意见");
  await Promise.resolve();
  assert.equal(seen.length, 2);
  drafts[0]("A 的意见");
  assert.equal(await got, "完整结果");
  assert.equal(seen.length, 3);
  assert.equal(progress.length, 2);
  assert.deepEqual(
    seen.map((x) => x.prompt),
    plan("领导").map((x) => x.prompt),
  );
  assert.deepEqual(JSON.parse(seen[2].input), {
    本次资料: JSON.parse(base.input),
    视角简报: { A: "A 的意见", B: "B 的意见" },
  });
  let count = 0;
  const probe = () => {
    count++;
    return "测试";
  };
  for (const bad of [
    { relation: "__proto__" },
    { relation: "同事" },
    { input: "{}" },
    { input: "X" },
    { input: "X".repeat(20001) },
    { input: base.input.replace("true", "false") },
    { input: base.input.replace('"B"', '"A"') },
  ]) {
    await assert.rejects(run({ ...base, ...bad, ask: probe }));
  }
  assert.equal(count, 0);
  for (const first of [
    () => {
      throw Error("失败");
    },
    () => null,
    () => "   ",
    () => "X".repeat(4001),
  ]) {
    count = 0;
    await assert.rejects(
      run({ ...base, ask: () => (++count === 1 ? first() : "正常") }),
    );
    assert.equal(count, 2);
  }
  count = 0;
  await assert.rejects(
    run({ ...base, ask: () => (++count === 3 ? " " : "正常") }),
  );
  assert.equal(count, 3);
  for (const stage of [0, 1, 2, 3]) {
    const c = new AbortController();
    count = 0;
    if (stage === 0) c.abort();
    const p = run({
      ...base,
      signal: c.signal,
      ask: () => {
        count++;
        if (stage === 1 || count === 3) return new Promise(() => {});
        return "已完成";
      },
      progress: (t) => {
        if (stage === 2 && t.includes("第三次")) c.abort();
      },
    });
    if (stage === 1) c.abort();
    if (stage === 3) {
      await new Promise((r) => setImmediate(r));
      c.abort();
    }
    await assert.rejects(p, { name: "AbortError" });
    assert.equal(count, [0, 2, 2, 3][stage]);
  }
  console.log(
    "Multi-agent pair analysis passed: 9 relations, parallel A/B, ordered synthesis, consent, length, failure and cancellation (mocks only).",
  );
}
check().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
