// Shared decision rules for the worksheet and the command line. No probabilistic scoring.
const { match } = require("./themes.cjs");
const plain = require("../references/plain.json");
const words = {
  待核: "不确定",
  同向: "支持",
  反向: "有疑问",
  互补: "补充",
  无关: "没关系",
};
function explain(basis) {
  return [
    ...new Set(
      [...basis.matchAll(/〔([A-Za-z0-9-]+)〕/g)]
        .map((m) => plain[m[1]])
        .filter((v) => typeof v === "string"),
    ),
  ];
}
const systems = ["西方星盘", "八字", "紫微斗数", "MBTI", "盖洛普"];
const labels = ["待核", "同向", "反向", "互补", "无关"];
const full = require("./overview.cjs");
const depth = require("./reading.cjs");
const { route, entries, followups } = require("./questions.cjs");
const scenario = {
  全部: [full.question, full.next],
  个人: [
    "独自整理十分钟，能否更清楚地表达需求？",
    "自己记录两次相近任务中有没有漏掉关键信息。",
  ],
  职场: [
    "先写验收标准，能否减少下一轮返工？",
    "负责人选两件范围相近的任务，记录返工轮次和准备时间。",
  ],
  家庭: [
    "先征求同意再给建议，能否减少打断？",
    "发起者先询问是否愿意听建议，分别记录中断次数和感受。",
  ],
  恋爱: [
    "暂停并约定何时回来，能否让双方更愿意继续谈？",
    "双方自愿约定返回时间，分别记录有没有回来、是否感到压力。",
  ],
  未来: [
    "试行一周新职责，能否在原工时内完成？",
    "本人先记录一周基线，再比较交付量和超时。无改善就恢复原分工。",
  ],
};
const clean = (v) => (typeof v === "string" ? v.trim() : "");
function analyze(d) {
  if (!clean(d.question)) throw Error("先写一个可以观察的问题");
  if (!Object.hasOwn(scenario, d.scene)) throw Error("请选择场景");
  if (!Array.isArray(d.people) || ![1, 2].includes(d.people.length))
    throw Error("请提供一或两人");
  if (d.people.length === 2 && d.joint_consent !== true)
    throw Error("双人须经双方同意");
  const reports = d.people.map((p, i) => {
    const seen = new Set(),
      dup = [];
    const lines = systems.map((name, k) => {
      const r = p.rows?.[k] || {},
        basis = depth.repairBasis(clean(r.basis), k),
        why = clean(r.why);
      let status =
        labels.includes(r.status) && basis && why ? r.status : "待核";
      if (basis && why && seen.has(why)) {
        dup.push(name);
        status = "待核";
      }
      if (why && basis) seen.add(why);
      const guessed =
        k === 3 && /自估|猜测|不确定|应该是|未确认|暂定|可能是/.test(basis);
      return {
        name,
        basis,
        why,
        status: guessed ? "待核" : status,
        tips: guessed ? [] : explain(basis),
        guessed,
      };
    });
    const group = (s) => lines.filter((x) => x.status === s).map((x) => x.name);
    const pro = group("同向"),
      con = group("反向");
    const conflict = pro.length && con.length;
    const yes = clean(p.yes),
      no = clean(p.no),
      alt = clean(p.alt),
      stop = clean(p.stop),
      outcome = clean(p.outcome);
    const finding =
      yes && no
        ? yes === no
          ? "同一件事填了两次，先看看是不是写错了。"
          : "有符合的例子，也有反例。先看看两次哪里不一样。"
        : no
          ? "已经有一次对不上了，先别急着下结论。"
          : yes
            ? "有符合的例子。换个场合还会这样吗？"
            : "还没有实际例子，暂时说不准。";
    const compare = conflict
      ? "你标出的看法有分歧。" +
        pro.join("、") +
        "支持这个想法，" +
        con.join("、") +
        "提醒你再想想。"
      : pro.length > 1
        ? "你觉得" + pro.join("、") + "都支持这个想法。还需要看实际发生的事。"
        : con.length > 1
          ? "你从" + con.join("、") + "都看到了疑点。可以再找一种解释。"
          : pro.length || con.length
            ? "目前只有一项明确表态，其他资料可以先放一放。"
            : "还看不出哪些说法支持或质疑这个想法。";
    const next =
      !yes && !no
        ? "先记一次最近的经历。谁说了什么，后来怎么样了？"
        : yes === no
          ? "把重复的那条换成另一次经历，想不起来就先留空。"
          : yes && no
            ? "下次尽量只变一个地方，再看结果有没有不同。"
            : no
              ? "想想那次有什么特别的地方。换个说法能解释得通吗？"
              : "再想一次情况差不多、结果却不同的经历。";
    return {
      areas:
        d.scene === "全部" && i === 0
          ? full.overview(
              d,
              lines.map((l) => (l.guessed ? { ...l, basis: "" } : l)),
            )
          : [],
      matches: match(lines.map((l) => (l.guessed ? { ...l, basis: "" } : l))),
      person: i ? "B" : "A",
      lines,
      groups: Object.fromEntries(labels.map((x) => [x, group(x)])),
      dup,
      compare,
      finding,
      yes,
      no,
      alt,
      stop,
      outcome,
      next,
    };
  });
  const pair = reports.length === 2;
  const joint = [];
  if (pair) {
    for (const t of reports[0].matches) {
      const b = reports[1].matches.find((x) => x.title === t.title);
      if (b)
        joint.push(
          "你们的资料都提到“" +
            t.title +
            "”。分别回答，再核对彼此是否希望同一种做法。" +
            t.q,
        );
    }
    for (let i = 0; i < systems.length; i++) {
      const a = reports[0].lines[i],
        b = reports[1].lines[i];
      if (
        ["同向", "反向"].includes(a.status) &&
        ["同向", "反向"].includes(b.status) &&
        a.status !== b.status
      )
        joint.push(
          systems[i] +
            " 的方向标注不同。A 选了“" +
            words[a.status] +
            "”，B 选了“" +
            words[b.status] +
            "”。先确认双方说的是不是同一件事。",
        );
    }
    if (!joint.length)
      joint.push(
        "没有匹配到双方共同议题或相反标注。请分别描述希望对方做什么、不要做什么。",
      );
  }
  const shared =
    pair && (d.joined === true || d.people.some((p) => p.sky))
      ? require("./compare.cjs").compare(d)
      : null;
  const reading = depth.read(d, reports, shared);
  if (reading.mismatch?.length) {
    const conflicted = reading.mismatch;
    const skip = [
      conflicted.some((v) => ["月亮", "水星"].includes(v)),
      conflicted.includes("四柱"),
      conflicted.some((v) => !["月亮", "水星", "四柱"].includes(v)),
    ];
    const r = reports[0];
    const safeLines = r.lines.map((l, i) =>
      skip[i] || l.guessed ? { ...l, basis: "" } : l,
    );
    r.matches = match(safeLines);
    if (r.areas.length) r.areas = full.overview(d, safeLines);
    for (const [i, flag] of skip.entries()) if (flag) r.lines[i].tips = [];
  }
  const q =
    d.mode === "ask" && !d.joined
      ? route(d.question, d.auto ? null : d.scene, d.context)
      : null;
  const chosen =
    q && [0, 1].includes(d.branch)
      ? followups[entries.indexOf(q)]?.[d.branch]
      : null;
  const action = reading.urgent
    ? reading.lead
    : clean(d.action) ||
      shared?.task ||
      chosen ||
      q?.[7] ||
      scenario[d.scene][1];
  const md = [
    (d.demo === true ? "虚构示例\n\n" : "") +
      "# " +
      (shared?.relation || d.scene) +
      " · " +
      d.question,
  ];
  if (reading.urgent)
    return {
      reports,
      joint,
      action,
      reading,
      markdown: depth.markdown(reading),
    };
  if (reading.sources && !pair) {
    const r = reports[0];
    require("./synthesis.cjs").enrich(reading, r);
    const personal = [
      (d.demo ? "虚构示例\n\n" : "") + "# 人物分析",
      d.other ? "根据本次观察整理，以当事人的表述为准。" : "",
      depth.markdown(reading),
    ];
    return {
      reports,
      joint,
      action,
      reading,
      markdown: personal.filter(Boolean).join("\n\n"),
    };
  }
  if (q) md.push(reading.answer || q[3]);
  if (d.other && !d.joined)
    md.push("以下根据观察整理。例子和第一人称话术都需要当事人核对。");
  md.push(depth.markdown(reading));
  if (q)
    md.push(
      "## 两种可能",
      ...q.slice(4, 6).map((v) => v.replace("|", "　")),
      "可以这样说　“" + q[6] + "”",
    );
  if (clean(d.context)) md.push("本次填写的补充信息　" + clean(d.context));
  if (shared) md.push(shared.markdown);
  for (const r of reports) {
    if (!r.yes && !r.no && !r.alt && !r.outcome) continue;
    md.push("## " + (pair ? r.person + " · " : "") + "真实经历", r.finding);
    if (r.yes) md.push("符合想法的那次　" + r.yes);
    if (r.no) md.push("没对上的那次　" + r.no);
    if (r.alt) md.push("另一种可能　" + r.alt);
    md.push(r.next);
    if (r.outcome) md.push("后来怎么样了　" + r.outcome);
  }
  if (pair)
    md.push(
      "## 两个人怎么配合",
      ...joint,
      "A → B　" + (clean(d.ab) || "待 B 确认"),
      "B → A　" + (clean(d.ba) || "待 A 确认"),
    );
  md.push(
    "## 下一次怎么试",
    action,
    "什么时候看结果　" + (clean(d.date) || "还没定"),
  );
  for (const r of reports)
    md.push(
      (pair ? r.person + " · " : "") +
        "什么时候停　" +
        (r.stop || "有人不愿继续或负担变大就停。"),
    );
  for (const r of reports) {
    md.push(
      "## " + (pair ? r.person + " · " : "") + "五套资料分别提醒了什么",
      r.compare,
    );
    for (const x of r.lines) {
      md.push(
        "### " + x.name + " · " + words[x.status],
        x.why ||
          (!x.basis ? "还没有这份资料。" : "还没写这条和问题有什么关系。"),
      );
      for (const tip of x.tips) md.push("换成日常的话　" + tip);
    }
    if (r.matches.length)
      md.push("### 几套资料都提到的问题", ...r.matches.map((t) => "- " + t.q));
    if (r.dup.length)
      md.push("这几项的理由和前面重复，先标成不确定。" + r.dup.join("、"));
  }
  md.push(
    "## 想查原文时再看",
    "星盘、八字和紫微用的是同一份出生资料。两份测评也可能都是自己填的。几种说法相似，不能直接当成几次证明。",
  );
  for (const [index, r] of reports.entries()) {
    const bio = d.people[index].bio;
    const h = index ? bio?.habits : (d.habits ?? bio?.habits);
    const opts = depth.normalize(index ? bio?.depth : (d.depth ?? bio?.depth));
    const choices = [
      ...require("./questions.cjs").prompts.map(([q, values], i) => [
        q,
        values[h?.[i]],
      ]),
      ...depth.extra.map(([q, values], i) => [q, values[opts[i]]]),
    ];
    for (const [label, v] of choices)
      if (typeof v === "string")
        md.push("- " + (pair ? r.person + " · " : "") + label + "　" + v);
    for (const x of r.lines)
      if (x.basis)
        md.push(
          "- " +
            (pair ? r.person + " · " : "") +
            x.name +
            "（" +
            x.status +
            "）　" +
            x.basis,
        );
    for (const t of r.matches) md.push(t.title + "　" + t.src);
  }
  return { reports, joint, action, reading, markdown: md.join("\n\n") };
}
module.exports = { analyze, systems, labels, scenario, words, explain, plain };
if (typeof window === "undefined" && require.main === module) {
  try {
    console.log(
      analyze(JSON.parse(require("fs").readFileSync(0, "utf8"))).markdown,
    );
  } catch (e) {
    console.error(e.message);
    process.exitCode = 2;
  }
}
