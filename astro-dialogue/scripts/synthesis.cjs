// A link between two symbols is a reading hypothesis. Only a person's record can test it.
const { themes } = require("./themes.cjs");
const { gods } = require("./atlas.cjs");
const pool = new Map(
  [
    ...require("../references/cards.json").cards,
    ...require("../references/cn/cards.json").cards,
  ].map((c) => [c.id, c]),
);
const titles = ["西方星盘", "八字", "紫微斗数", "MBTI", "盖洛普"];
const keys = ["west", "bazi", "zi", "mb", "cs"];
// Topic, relevant chart entries, related assessment topics, practical distinction, counterexample.
const topics = [
  [
    "表达与判断",
    "p2",
    "b2",
    "z命宫",
    [4, 5],
    "讨论与承诺的分界",
    "比如“周六我有空，还得等小许回我。今晚八点我再确认，先别买票”。这样对方就知道哪一步可以做，哪一步还得等。",
    "要是只有一个人总把你的提议当承诺，也可能是你们对“可以”这个词的理解不同。",
  ],
  [
    "情感与亲密",
    "p1",
    "b2",
    "z夫妻",
    [2, 6],
    "失约后的信任修复",
    "“对不起，改天再约”能解释今天的事。“周六我空出来了，你有空的话我来订位”让你知道，对方也在想办法见你。",
    "反复欺骗、威胁或无视拒绝时，先保护自己的安全。仅凭一个人的资料也猜不到另一个人在想什么。",
  ],
  [
    "事业与成长",
    "h10",
    "b1",
    "z官禄",
    [0, 1],
    "岗位内容与决定权",
    "如果你喜欢找出错在哪里，能试新办法的岗位可能更合适。如果你喜欢当面帮客户把麻烦解决，整天改表格反而可能让你坐不住。",
    "要是少接几单、按时下班以后就舒服多了，先看看工作量。你未必需要换行业。",
  ],
  [
    "金钱与价值",
    "h2",
    "b3",
    "z财帛",
    [0, 4],
    "容易遗漏的时间成本",
    "改稿、开会、教对方使用，都占时间。做固定薪水的工作，也可以记下新接了哪些事、原来的工作有没有相应减少。",
    "数字只为举例。能谈到多少报酬取决于合同、市场和双方的选择。盘面算不出收入。",
  ],
  [
    "家庭与边界",
    "h4",
    "b0",
    "z田宅",
    [2, 3],
    "家务背后的安排与跟进",
    "如果改成“周三晚饭你来安排”，连吃什么、缺什么、什么时候买都交给同一个人，另一方才真正有一个晚上不用惦记。",
    "若最近正好有人生病、搬家或特别忙，一时多做几件事，不能说明家里一直这样分工。",
  ],
  [
    "未来与选择",
    "p4",
    "b3",
    "z迁移",
    [1, 3],
    "试做期间的判断依据",
    "先做完一件小事，从准备一直做到收尾。几周后，再看最费时间的是哪一步，能得到多少回报，以及你还想不想接第二次。",
    "如果换个搭档或调一下分工就明显轻松了，原来的烦恼可能跟谁一起做更有关。",
  ],
  [
    "健康与休息",
    "p1",
    "b2",
    "z疾厄",
    [],
    "判断休息效果的日常线索",
    "比如跟朋友聊到很晚，回家心里舒服了，第二天开会却直打哈欠。下次早点结束，留足睡觉的时间，再看看白天的精神。",
    "判断身体情况要看实际症状和医学检查。若不适持续或影响生活，请及时就医。",
  ],
];
const section = (a, k) => a.atlas.sections.find((s) => s.key === k);
function get(sec, id) {
  const v = sec.entries.find((e) => e.id === id);
  if (!v || v.revised) return null;
  const i = keys.indexOf(sec.key);
  const short =
    i === 0
      ? v.source
      : i === 1
        ? v.tag + " · " + v.source.split(" · ")[0]
        : v.tag.split(" · ")[0] + " · " + v.label.split(" · ")[0];
  const hint =
    i === 0
      ? id.startsWith("h")
        ? v.body.split("。")[0]
        : v.label
      : i === 1
        ? v.body.split("。").slice(0, 1).join("")
        : v.body
            .split("。")
            .slice(0, v.body.startsWith("这里没有") ? 3 : 1)
            .join("。");
  return {
    name: sec.title,
    ref: short,
    text: v.plain || hint.replace(/。?$/, "。"),
    target: "atlas-" + sec.key + "-" + id,
  };
}
function studyFor(sec, custom) {
  const e = sec.entries;
  const at = (id) => e.find((v) => v.id === id);
  const items = [];
  function add(ids, label, body, example, limit) {
    const refs = ids.split(" ").map(at);
    if (refs.some((z) => !z || z.revised)) return;
    const id = "deep" + items.length;
    const source = refs
      .map((z) =>
        sec.key === "west"
          ? z.source
          : sec.key === "zi"
            ? z.tag.split(" · ")[0] + " · " + z.label.split(" · ")[0]
            : z.tag,
      )
      .join("　×　");
    items.push({
      id,
      tag: "组合深读",
      group: "组合深读",
      label,
      body,
      example,
      limit,
      source,
      refs: ids.split(" "),
    });
  }
  if (custom) {
    for (const args of custom) add(...args);
    return items;
  }
  if (sec.key === "west") {
    for (const [left, right, label, scene, limit] of [
      [
        2,
        1,
        "表达与理解之间的距离",
        "比如你把迟到的原因解释得很清楚。对方还是难过，因为那半个小时里一直没人告诉他还要等多久。",
        "在工作中清楚表态与回家后暂时不想谈，可能只是精力差异。",
      ],
      [
        3,
        4,
        "产生好感与主动靠近的节奏",
        "比如两人一直谈得来，但到了共同安排周末时，才显出双方主动程度和实际投入的差别。",
        "关系的进展以双方明确意愿为准，单方位置不能推断另一方的心意。",
      ],
      [
        5,
        6,
        "扩大机会时要一起考虑长期成本",
        "接手更大范围的业务时，能带来的新经验和必须长期承担的维护可能落在不同的人身上。把下个月还得接着做的事单独列出来，更容易看清这次机会。",
        "如果新增资源已足够支持新职责，规模增加也能让个人负担下降。",
      ],
    ]) {
      const a = at("p" + left),
        b = at("p" + right);
      if (!a || !b) continue;
      const aspect = at(
        "a" + Math.min(left, right) + "-" + Math.max(left, right),
      );
      const same =
        sec.chart.points.find((p) => p.i === left).s ===
        sec.chart.points.find((p) => p.i === right).s;
      add(
        "p" + left + " p" + right,
        label,
        `${a.tag.split(" · ")[0]}用来谈${a.tag.split(" · ")[1]}。${a.plain}${b.tag.split(" · ")[0]}用来谈${b.tag.split(" · ")[1]}。${b.plain}${same ? "两者落在同一星座，可能用相似的方式满足两种需要。" : "这两颗星落在不同星座。下面的例子说明这两种反应怎样出现在同一件事里。"}${aspect ? aspect.body : ""}`,
        scene,
        limit,
      );
    }
  } else if (sec.key === "bazi") {
    const p = sec.chart.pillars;
    for (const [l, r, label, example, limit] of [
      [
        1,
        2,
        "环境要求与自己的做法",
        "同一项任务有明确期限时，先达标再改进可能更省力。若评价标准一直变动，再多准备也很难消除不确定。",
        "如果换一位负责人后摩擦就消失，先考虑组织方式。",
      ],
      [
        0,
        3,
        "从已有经验到独立完成",
        "跟着样本完成第一遍，和独自解决样本里没有的例外，需要的能力不同。后者更容易显出个人判断。",
        "年柱和时柱是两个观察角度，不能据此推断童年经历或晚年结果。",
      ],
    ]) {
      const a = p[l].role,
        b = p[r].hidden[0][1];
      add(
        "b" + l + " b" + r,
        label,
        `${p[l].name}天干为${a}，侧重${gods[a]}。${p[r].name}地支本气为${b}，侧重${gods[b]}。${a === b ? "两处都强调同一种处理方式，压力下尤其要留意用力过度。" : "可以分别看看别人希望你做什么，以及轮到自己动手时，你想先做哪一步。"}`,
        example,
        limit,
      );
    }
  } else {
    for (const [l, r, label, example, limit] of [
      [
        "命宫",
        "迁移",
        "熟悉环境和新环境里的不同表现",
        "第一次接手陌生任务时，原先熟悉的分工失效。此时最先处理的事，比平日按流程做事更能显出应变方式。",
        "如果只是被指派为负责人，负责协调不能直接算成性格。",
      ],
      [
        "官禄",
        "财帛",
        "做得好与获得回报的区别",
        "例如改善交接让失误减少，日常表现是团队更稳定，能带去谈回报的是返工时间、成本和职责的变化。",
        "现实收入仍取决于市场、合同与分配权。",
      ],
      [
        "夫妻",
        "福德",
        "相处舒服与独处放松的条件",
        "一场精心安排的约会很愉快，回家以后仍然需要安静。这两种体验可以同时出现。",
        "工作量过大、睡眠不足也会改变社交意愿。",
      ],
    ]) {
      const a = at("z" + l),
        b = at("z" + r);
      if (a && b)
        add(
          "z" + l + " z" + r,
          label,
          `${l}谈${a.tag.split(" · ")[1]}。${a.body.split("。").slice(0, 3).join("。")}。${r}谈${b.tag.split(" · ")[1]}。${b.body.split("。").slice(0, 3).join("。")}。`.replace(
            /。+/g,
            "。",
          ),
          example,
          limit,
        );
    }
  }
  return items;
}
// Keep interpretation, user observations and hypothetical scenes distinguishable.
const perspectives = [
  [
    "说出来时，想法可能还没有定下来",
    "说出一个想法，有时只是邀请别人一起讨论。比如你说“我觉得周六挺好”，对方可能已经开始订票了。你还在比较周六和周日谁更方便，对方却以为日子定了。接下来你说“也可以周日”，在对方听来就像临时反悔。",
    "下次讨论结束时补一句“今天定了日期，地点还没定”。",
  ],
  [
    "心动与安心，往往要看不同的时刻",
    "一个人主动约你，可能让你心动。计划变了以后，对方还记得主动补约，才更容易让你放心。假如对方临时要加班，提前告诉了你，你也能理解。可到了下周，还得你自己追着问哪天见。几次下来，难受的可能是只有你一直惦记着见面。",
    "如果你在意的是对方主动再约，可以说“这次你忙我理解，等你排好时间，下一次你来约我吧。”",
  ],
  [
    "接下一项责任之前，先看自己能改变什么",
    "同一个岗位，能不能改掉让人反复出错的步骤，会影响你每天做的事。比如每周都有客户抱怨发错货。一个团队让你每天打电话道歉，另一个团队允许你跟仓库一起改标签。你在两边都很努力，能改变的事却差很多。",
    "面试时可以说“我想听一个最近的例子。上次客户反复遇到同一个问题，团队后来怎么处理的。”",
  ],
  [
    "算清一次交付背后的长期投入",
    "一份工作值不值得接，要把交完以后还得花的时间也算进去。假如一份活做完要五小时，收一千元，平均每小时两百元。交完以后又免费改了五小时，平均每小时就只剩一百元。这里还没扣掉其他开销。",
    "把下次工作的时间分成动手做、来回沟通、事后修改三项记下来。再接同类的活时，用总时长估价。",
  ],
  [
    "照顾家人，也包括那些看不见的安排",
    "有人负责动手，有人负责记住什么时候该做、还缺什么。后面这部分也会让人累。比如家里约好一个人买菜，一个人做饭。可做饭的人还得看冰箱、想菜单、列清单，快下班了再提醒一句“别忘了买”。就算不用去超市，这件事也一直放不下。",
    "找一件每周都要做的事，约好谁负责从头做到尾，试一周再看还有谁需要提醒。",
  ],
  [
    "一个新方向，先试过最普通的一天再决定",
    "刚开始喜欢一件事，和愿意长期做它最费时的那一部分，可能是两种感受。比如喜欢拍照，真要靠它赚钱，一天里可能还要找客户、挑片、改图、催尾款。周末拍两小时很开心，和每周都愿意做这些事，是两回事。",
    "试之前给自己定个上限，比如总共两个周末。到了约定的日子再决定要不要继续。",
  ],
  [
    "心情好转与体力恢复，可以分开观察",
    "跟朋友聊完以后心里舒坦了，第二天也可能照样犯困。心情好转和睡够了是两回事。星盘、八字和紫微都不能诊断疾病，也看不出身体缺哪种营养。",
    "可以记一周的睡觉时间、起床时间和白天的精神。持续不舒服就去看医生，不必等记满一周。",
  ],
];
// Each line is a possible example, never a reported event. Index columns follow topics.
const pillarScenes = {
  印: [
    "先看一份别人做过的样本，再说自己准备改哪儿。",
    "碰到一次临时改约，你可能想起上次对方后来有没有再约你。",
    "每次出错都在交班后，你可能想先翻翻前几次的记录。",
    "接一份新活时，可以先看看上次花了多少时间改稿。",
    "家人说起自己当年怎么选房，你可能会先听听他们吃过什么亏。",
    "去一个新行业前，你可能想先找个做过这行的人聊聊日常。",
  ],
  比: [
    "大家意见不同时，你可能想自己试一次再表态。",
    "约会怎么安排，你可能希望两个人轮流拿主意。",
    "临时有人请假，你可能希望先说好谁顶班、谁把原来的活接过去。",
    "几个人合伙时，谁先垫钱、最后怎么分，值得开工前说清。",
    "家里要添一件大件，先说清各出多少，能少一次争执。",
    "试一件新事时，可以先约定哪部分自己做、哪部分跟人合作。",
  ],
  食: [
    "你可能喜欢先摆出一份草稿，指着具体地方说哪里想改。",
    "有时你会用一件小事表达在意，比如把对方爱吃的菜留一份。",
    "你可能想把最容易出错的一步演示给新同事看。",
    "你能帮别人少走哪些弯路，讲一个例子比列一串技能更清楚。",
    "把“家里太乱”说成“吃完饭把桌子收干净”，家人更容易知道从哪做起。",
    "有个想法时，可以先做一份样品，看看谁真的用得上。",
  ],
  财: [
    "听到一个新计划，你可能会先算要花多少钱、占几个晚上。",
    "比起花多少钱，你可能更在意对方有没有特地为你留出时间。",
    "接手一件急事时，你可能先看手上有几个人能帮忙。",
    "报价之前，得把来回沟通和修改花的时间也算进去。",
    "家里添置东西时，你可能会多想一步，买回来谁用、谁收拾。",
    "换方向前，先算一算几个月没有固定收入，手上的钱够不够用。",
  ],
  官: [
    "讨论结束前，你可能想听清谁来决定、哪天给答复。",
    "你可能很看重说过的话算数。临时有事，也希望对方能早点说。",
    "临时多了一件急事，最好让负责人同时说清哪件可以晚交。",
    "接活之前，你可能想先约好做到哪一步收钱、谁来确认。",
    "轮流做饭之前，还得说好谁买菜、谁洗碗。",
    "试一份新工作前，先了解别人怎样判断你做得好不好。",
  ],
};
function everyday(sec, id, n, original) {
  if (n === 6 && sec.key === "bazi")
    return "八字里的五行是传统分类。单看哪一项多、哪一项少，看不出身体缺什么。";
  if (sec.key === "bazi") {
    const pillar = sec.chart.pillars[Number(id.slice(1))];
    const role = pillar.role === "日主" ? pillar.hidden[0][1] : pillar.role;
    const key = {
      正印: "印",
      偏印: "印",
      比肩: "比",
      劫财: "比",
      食神: "食",
      伤官: "食",
      正财: "财",
      偏财: "财",
      正官: "官",
      七杀: "官",
    }[role];
    return pillarScenes[key]?.[n] || original;
  }
  if (sec.key === "zi" && n === 2) {
    const stars = sec.chart.ps.find((p) => p.name === "官禄")?.stars || [];
    if (stars.includes("巨门"))
      return "比如主管说“做一版”，你以为交草稿就行，他等的却是能发给客户的成品。";
    if (stars.includes("破军"))
      return "每周都要手动核对同一份表，你可能想花半天把公式设好，以后一次算完。";
  }
  return original;
}
function enrich(a, r, custom) {
  if (!a.atlas) return;
  const ss = a.atlas.sections;
  for (const s of ss) s.deep = studyFor(s, custom?.[s.key]);
  const exclude = [
    a.mismatch.some((m) => ["水星", "月亮"].includes(m)),
    a.mismatch.includes("四柱"),
    a.mismatch.some((m) => !["水星", "月亮", "四柱"].includes(m)),
    a.tentative || r.lines[3].guessed,
    false,
  ];
  const valid = [/^(ME|MO)/, /^SS/, /^Z[XFGH]/, /^MB-/, /^CS-/];
  const codes = r.lines.map((v, i) => [
    ...new Set(
      [...v.basis.matchAll(/〔([A-Z0-9-]+)〕/g)]
        .map((m) => m[1])
        .filter((id) => valid[i].test(id) && pool.has(id)),
    ),
  ]);
  if (codes[3].length > 1) exclude[3] = true;
  const states = r.lines.map((v, i) => {
    const sec = section(a, keys[i]),
      used = !exclude[i] && !!(sec || codes[i].length);
    const status = exclude[i]
      ? i === 3 && v.guessed
        ? "自估 · 未采用"
        : "资料冲突 · 停用"
      : sec
        ? sec.caption
        : used
          ? codes[i].map((id) => pool.get(id).title.split(" ")[0]).join("、")
          : v.basis
            ? "缺少可识别结果"
            : "尚未提供";
    return { name: titles[i], used, status };
  });
  const rows = [];
  for (const [
    n,
    [tag, w, b, z, related, headline, body, limit],
  ] of topics.entries()) {
    const rule = custom?.cross?.[n];
    const scene = ["个人", "恋爱", "职场", null, "家庭", "未来", null][n];
    if (a.chapters.length === 1 && a.chapters[0].scene !== scene) continue;
    const title = ["解析", "情感", "事业", "金钱", "家庭", "未来", "健康"][n];
    const evidence = [];
    let invalid = false;
    for (let i = 0; i < 5; i++) {
      if (!states[i].used) continue;
      const sec = section(a, keys[i]);
      if (sec) {
        const refs = rule ? rule.evidence[i][0].split(" ") : [[w, b, z][i]];
        const found = refs.map((id) => get(sec, id));
        if (found.every(Boolean)) {
          const item = { ...found[0], targets: found.map((f) => f.target) };
          if (rule) {
            item.ref = rule.evidence[i][1];
            item.text = rule.evidence[i][2];
          } else item.text = everyday(sec, refs[0], n, item.text);
          evidence.push(item);
        } else if (rule) invalid = true;
      } else {
        const c = codes[i]
          .map((id) => pool.get(id))
          .find((c) =>
            related.some((k) => themes[k][1].split(" ").includes(c.id)),
          );
        if (!c) continue;
        const v = c.fields;
        evidence.push({
          name: titles[i],
          ref: c.title.split(" ")[0],
          text:
            {
              "MB-ISTJ":
                "如果上次因为漏看一项出了错，你可能会把它写进下次的检查清单。",
              "CS-01":
                "比如有人说换个办法能省一半时间，你可能想先看看他是按哪几次算的。",
              "CS-33":
                "答应替同事看一眼之后，你可能会一直惦记着，直到对方把事情做完。",
            }[c.id] ||
            v.待核对的贡献 ||
            v.可能贡献 ||
            v.定位 ||
            v.候选支持 ||
            "仅有位置记录，缺少完整盘面。",
        });
      }
    }
    if (invalid || evidence.length < 2) continue;
    if (n === 6 && !rule) {
      const recovery = a.inputs.find((t) =>
        ["独处一会儿", "有人陪我聊", "换个环境走走"].includes(t),
      );
      if (recovery)
        evidence.unshift({
          name: "本次填写",
          ref: "恢复偏好",
          text:
            "本次选择了“" +
            recovery +
            "”。这说明你喜欢这样休息。有没有休息够，还得看之后的感受。",
        });
    }
    const source = evidence.map((t) => t.name + " · " + t.ref).join(" / ");
    const [suggestion, perspective, action] = perspectives[n];
    const label = rule?.label || suggestion;
    // Examples are illustrations. The actual reading comes from the selected record.
    const explain = rule?.body || perspective;
    const more = (rule?.more || []).map((z) => ({ ...z }));
    if (n === 3) {
      const work = a.chapters.find((c) => c.scene === "职场");
      if (work) {
        const money = (z) =>
          z.source?.startsWith("收入试验 · ") || z.domain === "金钱";
        more.push(
          ...(
            a.comparison?.rows.find((t) => t.id === "topic3")?.more || []
          ).filter(money),
          ...work.body.filter(money),
        );
        work.body = work.body.filter((z) => !money(z));
      }
    }
    rows.push({
      id: "topic" + n,
      scene,
      title,
      more,
      action: rule?.action || action,
      tag,
      label,
      body: explain,
      source,
      evidence,
      contrast: rule?.contrast || headline,
      example: rule?.example || body,
      limit: rule?.limit || limit,
    });
  }
  const records = [r.yes, r.no, r.alt, r.outcome].flatMap((v, i) =>
    v ? [[["符合的经历", "相反的经历", "其他解释", "后来发生的事"][i], v]] : [],
  );
  const used = states.filter((t) => t.used).length;
  const status = r.no
    ? "你提供了不同的经历，以下说法不一定适用"
    : records.length
      ? "可对照你填写的经历来看"
      : "还没有你的经历记录，下文是推测和举例";
  const intro = custom?.intro?.[0] || a.title;
  const note = rows.length
    ? (states.slice(0, 3).filter((s) => s.used).length > 1
        ? "这几张盘都来自同一份出生资料。"
        : "") + "几种说法相似，也不能证明它们说得准。"
    : used < 2
      ? "目前还没有两份能放在一起比较的资料。下面先讲已有的内容，自估的类型没用来做判断。"
      : "现有资料谈的是不同的事，暂时没法相互印证。";
  const scope = states
    .filter((t) => t.used)
    .map((t) => t.name)
    .join(" · ");
  const tensions = r.lines
    .filter(
      (t, i) =>
        states[i].used &&
        ["同向", "反向", "互补", "无关"].includes(t.status) &&
        t.why,
    )
    .map((t) => [t.name + " · " + t.status, t.why]);
  rows.sort(
    (a, b) =>
      [0, 1, 2, 3, 4, 6, 5].indexOf(Number(a.id.slice(5))) -
      [0, 1, 2, 3, 4, 6, 5].indexOf(Number(b.id.slice(5))),
  );
  a.comparison = {
    customIntro: !!custom?.intro,
    overview: custom?.intro?.[1] || a.lead,
    states,
    rows,
    records,
    status,
    intro,
    note,
    scope,
    tensions,
  };
}
// Use one sequence for both interactive navigation and print.
function chapters(a) {
  const v = a.comparison;
  const result = v.rows.map((row) => ({
    title: row.title,
    row,
    chapter: row.scene ? a.chapters.find((c) => c.scene === row.scene) : null,
  }));
  for (const c of a.chapters)
    if (!result.some((t) => t.chapter === c))
      result.push({ title: c.title, chapter: c });
  return result.sort(
    (a, b) =>
      ["解析", "情感", "事业", "金钱", "家庭", "健康", "未来"].indexOf(
        a.title,
      ) -
      ["解析", "情感", "事业", "金钱", "家庭", "健康", "未来"].indexOf(b.title),
  );
}
function markdown(a, sections) {
  const v = a.comparison;
  const lines = [
    "## 交叉验证",
    v.intro,
    v.overview,
    v.customIntro ? "" : a.origin,
    v.status,
    v.note,
    ...v.states.map((t) => "- " + t.name + "　" + t.status),
  ];

  for (const [label, body] of [...v.tensions, ...v.records])
    lines.push("**" + label + "**　" + body);
  for (const { title, row: t, chapter: c } of chapters(a)) {
    lines.push("### " + title);
    const early = c && !v.customIntro && c !== a.chapters[0] && c.body.length;
    if (early) lines.push(...sections(c.body.slice(0, 1)));
    if (t) {
      lines.push("**" + t.label + "**", t.body);
      if (!t.revised)
        lines.push(
          "**" + t.contrast + "**　" + t.example,
          "**也有例外**　" + t.limit,
          ...t.evidence.map(
            (x) => "- " + x.name + "　" + x.text + "　（" + x.ref + "）",
          ),
        );
    }
    if (t?.more.length) lines.push(...sections(t.more));
    if (c === a.chapters[0]) {
      if (v.customIntro) lines.push("**" + a.title + "**", a.lead, a.origin);
      lines.push(...sections(a.notes));
    }
    if (c) lines.push(...sections(early ? c.body.slice(1) : c.body));
  }
  lines.push("### 建议", ...sections(actions(a)));
  return lines;
}
function actions(a) {
  return [
    ...a.comparison.rows
      .filter((t) => !t.revised && t.action)
      .map((t) => ({
        label: t.title,
        body: t.action,
        source: "交叉验证 · " + t.tag,
      })),
    ...a.advice,
  ];
}
module.exports = { enrich, markdown, chapters, actions };
