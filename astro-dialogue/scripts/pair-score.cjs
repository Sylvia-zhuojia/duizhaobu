// Count a shared behaviour in the same two episodes. No birth data or model output is used.
const partner = [
  [
    "倾听",
    "一方说起烦心事时，另一方让对方讲完再回应。",
    "下次先听完，用一句话说出你听到的难处，再看对方需不需要办法。",
  ],
  [
    "守约",
    "遇到计划变动，提出变动的人及时通知并处理后续。",
    "需要改期的人主动退订、重约，别让另一方一直留着时间。",
  ],
  [
    "分担",
    "两人办事时，各自负责的部分都能完成，不用另一人反复提醒。",
    "下次出门一人管活动，一人管返程。结束后核对谁还在替另一人操心。",
  ],
  [
    "边界",
    "有人说不愿意时，另一方尊重拒绝，停止催促。",
    "明确拒绝后要停下。反复施压或威胁时，优先保护安全，找可信赖的人支持。",
  ],
  [
    "修复",
    "发生分歧后，双方在约好的时间回来把事情谈完。",
    "需要缓一缓的人主动说好何时再聊，到时先听完上次没说完的话。",
  ],
];
const manager = [
  [
    "优先级",
    "临时加任务时，负责人明确说了原计划哪项可以延后。",
    "下属列出现有任务和工期，上级决定先后，并负责同步受影响的人。",
  ],
  [
    "授权",
    "开始前就明确了哪些事能自己决定，哪些需要上级确认。",
    "上级把可自行决定的事项和审批范围写清楚，下属只在超出范围时提请确认。",
  ],
  [
    "资源",
    "下属说明工作受阻后，上级在约定时间给出了资源或调整方案。",
    "下属说清障碍影响哪个节点。上级决定补人、缩范围还是改时间，并说明回复时点。",
  ],
  [
    "反馈",
    "上级反馈时指出了具体工作和可核对的修改标准。",
    "上级给一个达标例子，下属先试改一小段，双方确认后再铺开。",
  ],
  [
    "工时",
    "安排下班后的任务时，上级说清了是否紧急、最晚何时回应。",
    "上级明确哪些情况需要即时处理，非紧急事项留到工作时间，别默认下属随时在线。",
  ],
];
const peers = [
  [
    "交接",
    "交接时，接手的人拿到了要用的版本和未完成事项。",
    "交接人发一份最新材料，标出还差什么。接手人确认自己能开始的时间。",
  ],
  [
    "进度",
    "发现做不完时，在影响对方的下一步之前主动说明。",
    "有风险的一方提前报出最早可用时间，另一方先做不依赖它的部分。",
  ],
  [
    "补位",
    "请人临时帮忙时，事先说清了帮到哪一步、之后谁接回。",
    "需要帮忙的人说清范围和归还时间，原负责人继续负责最后交付。",
  ],
  [
    "贡献",
    "汇报共同成果时，双方的实际贡献都有交代。",
    "下次汇报前一起核对分工，漏记时由提交汇报的人向原接收方补正。",
  ],
  [
    "分歧",
    "出现不同意见时，双方按同一条事先约好的标准比较方案。",
    "各拿一个小样，用同一条验收标准比较。仍无结论时交给有决定权的人。",
  ],
];
const parent = [
  [
    "倾听",
    "孩子讲自己的经历时，父母先听完再给意见。",
    "父母先复述孩子最在意的事，得到回应后再判断是否需要给建议。",
  ],
  [
    "自主",
    "在年龄和安全允许的范围内，父母让孩子做了自己的选择。",
    "先区分哪些是安全要求，哪些只是大人的偏好。能由孩子决定的事项，留给孩子选。",
  ],
  [
    "隐私",
    "转述孩子的私事之前，父母先征得了孩子同意。",
    "日常分享先问本人，没获得许可就不转发。遇到安全风险可以及时求助。",
  ],
  [
    "照顾",
    "需要帮忙时，双方先说清想要哪种帮助，再动手安排。",
    "先确认需要陪伴、建议还是实际帮忙。孩子不必承担超出年龄和能力的责任。",
  ],
  [
    "修复",
    "争执平息后，父母主动听孩子说完并说明下一次会怎么做。",
    "父母先承认自己的话或做法造成了什么影响，提出一个自己能做到的改变。",
  ],
];
const topics = {
  恋爱: partner,
  领导: manager,
  下属: manager,
  同事: peers,
  父母: parent,
  子女: parent,
  职场: [
    [
      "目标",
      "开工前，两人对这次要交付的结果有相同理解。",
      "各写一句预期结果，把理解不同的词换成一个具体例子。",
    ],
    [
      "分工",
      "合作前明确了谁执行、谁审批、谁负责收尾。",
      "开始前把执行、批准、收尾分别交给具体的人。",
    ],
    [
      "验收",
      "交付前，验收的人和执行的人已经对齐标准。",
      "先看一份达标样例，把必须修改和可选优化分开。",
    ],
    [
      "变更",
      "需求变动时，双方同时更新了范围或交付时间。",
      "每增加一项需求，就明确要延时、加人还是减少另一项工作。",
    ],
    [
      "复盘",
      "结束后，双方对下一次要改进的动作达成了约定。",
      "只挑一次返工来复盘，把下次检查的时间和负责人写下来。",
    ],
  ],
  家庭: [
    [
      "家务",
      "约好的家务由负责的人做完，包括准备和收拾。",
      "把一件家务从准备到收尾完整分出去，下一次再看需不需要轮换。",
    ],
    [
      "开支",
      "动用共同预算前，相关的人都知道金额并同意。",
      "事先约好需要共同确认的金额，未同意的支出先不动用共同预算。",
    ],
    [
      "照护",
      "安排照护任务前，先确认了照顾者的时间和意愿。",
      "把照护拆成可选时段，给承担较多的人留出可以安心休息的时间。",
    ],
    [
      "隐私",
      "使用家人的私人物品前，先征得本人同意。",
      "先把公共用品和私人物品分开。私人用品等本人同意再用。",
    ],
    [
      "决定",
      "涉及共同安排的事，在答应别人之前先和家人商量。",
      "接到邀请的人先说要确认家人时间，商量好后再由同一个人对外答复。",
    ],
  ],
  朋友: [
    [
      "邀约",
      "约活动时，双方都能提出自己的偏好。",
      "方案里各保留一件想做的事，安排不下时轮流决定。",
    ],
    [
      "推辞",
      "有人拒绝邀约时，另一方没有要求反复解释。",
      "接受这一次拒绝。可以说下次有空再约，不需要追问私人原因。",
    ],
    [
      "互助",
      "请对方帮忙前，先确认了对方是否方便。",
      "把需要的帮助和耗时说清楚，允许朋友说不。",
    ],
    [
      "保密",
      "分享彼此的私事前，先问过当事人的意愿。",
      "未经许可不转发原话和截图。遇到安全问题仍然可以找人求助。",
    ],
    [
      "费用",
      "一起消费时，付款前说清了分摊方式。",
      "先给出预算和分摊方式，选双方负担得起的活动。",
    ],
  ],
};
const known = (v) => v === 0 || v === 1 || v === 2;
function normalize(data, relation) {
  if (
    typeof relation !== "string" ||
    !Object.hasOwn(topics, relation) ||
    data?.v !== 1 ||
    data.relation !== relation ||
    !Array.isArray(data.values)
  )
    return;
  const values = topics[relation].map((_, i) =>
    [0, 1].map((k) => {
      const row = data.values[i];
      return Array.isArray(row) && known(row[k]) ? row[k] : null;
    }),
  );
  if (values.some((row) => row.some(known))) return { v: 1, relation, values };
}
const intro =
  "回想近 30 天。每项对照最近两次同类经历，分别选出两次里做到的次数。每人只填自己的观察，另一方没填就留空。两人要对照同两件事，凑不齐两次就选「未知」。";
const formula =
  "每项等权，满分 100。个人分按自己已填项计算，双人分只取双方都填的项目。做到的总次数 ÷ 最多可能的次数 × 100，四舍五入。各自至少填 3 项才显示个人分，共同填写至少 3 项才显示双人分。未知不计入分母。";
const limit =
  "这是相处行为的自评，不代表匹配概率、人格或工作能力。越界和安全问题要单独处理。";
const count = (v) => (known(v) ? v + " 次" : "未知");
function metric(rows) {
  const n = rows.length;
  const score =
    n >= 3
      ? Math.round(
          (rows.flat().reduce((sum, x) => sum + x, 0) * 100) /
            (2 * n * rows[0].length),
        )
      : null;
  return { n, score };
}
function assess(d, data) {
  const items = topics[d.relation];
  const values = data?.values || items.map(() => [null, null]);
  const group = metric(values.filter((row) => row.every(known)));
  const personal = [0, 1].map((k) =>
    metric(values.map((row) => [row[k]]).filter(([v]) => known(v))),
  );
  const diffs = [],
    weak = [],
    strong = [];
  values.forEach(([a, b], i) => {
    const [topic, , action] = items[i];
    if (!known(a) || !known(b)) return;
    if (a !== b)
      diffs.push({
        topic,
        action,
        gap: Math.abs(a - b),
        text:
          "A 记得做到 " +
          count(a) +
          "，B 记得做到 " +
          count(b) +
          "。先确认两人回想的是同两件事，再说清各自认为什么算做到。",
      });
    else if (a === 2) strong.push(topic);
    else
      weak.push({
        topic,
        action,
        n: a,
        text: "两人都记录了 " + count(a) + "。",
      });
  });
  const priority =
    diffs.sort((a, b) => b.gap - a.gap)[0] || weak.sort((a, b) => a.n - b.n)[0];
  let next;
  if (priority)
    next = [
      (diffs.length ? "先对照不同看法" : "可以一起改善") +
        " · " +
        priority.topic,
      priority.text + priority.action + "下两次再看，这项有没有变得更容易。",
    ];
  else if (strong.length)
    next = [
      "值得保留 · " + strong.join("、"),
      "这些项目两次都做到了。各自说一件具体有效的做法，下一次遇到同类事情时继续用。",
    ];
  else {
    const lowest = values
      .map((row, i) => ({ i, n: row.find(known) }))
      .filter((x) => known(x.n))
      .sort((a, b) => a.n - b.n)[0];
    if (lowest) {
      const [topic, , action] = items[lowest.i];
      next = [
        (lowest.n === 2 ? "可以保留" : "可以先试") + " · " + topic,
        "目前没有双方都填过的项目。先按一方的记录看。" + action,
      ];
    }
  }
  return { group, personal, next, values };
}
function markdown(d) {
  const data = normalize(d?.pairScore, d?.relation);
  if (!data || d.joint_consent === false) return "";
  const s = assess(d, data);
  const scores = [s.group, ...s.personal].map(
    ({ n, score }, i) =>
      ["双人", "A 视角", "B 视角"][i] +
      " · " +
      n +
      "/5 项 · " +
      (score === null ? "不足 3 项，暂不计分" : score + " 分"),
  );
  const rows = topics[d.relation].map(
    ([title, prompt], i) =>
      "**" +
      title +
      "**　" +
      prompt +
      "　A " +
      count(s.values[i][0]) +
      "，B " +
      count(s.values[i][1]),
  );
  return [
    "## 相处评分 · 近 30 天",
    intro,
    ...scores,
    ...rows,
    ...s.next,
    formula,
    limit,
  ].join("\n\n");
}
module.exports = {
  topics,
  known,
  normalize,
  intro,
  formula,
  limit,
  count,
  assess,
  markdown,
};
