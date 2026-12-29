// Pure reading for a single selected record. No roster, conversation or storage access.
const { signs, bodies, hasSky, palaces } = require("./compare.cjs");
const plain = require("../references/plain.json");
const ten = {
  比肩: "比肩强调自主和同伴间的分工。",
  劫财: "劫财涉及共同资源的分配和竞争。",
  食神: "食神侧重稳定产出和经验分享。",
  伤官: "伤官涉及提出不同意见和改进方法。",
  正财: "正财关注明确的付出和约定的回报。",
  偏财: "偏财关注调动资源和把握机会。",
  正官: "正官重视责任归属和明确的标准。",
  七杀: "七杀侧重压力下的取舍与决断。",
  正印: "正印指向已有经验和可用的支持。",
  偏印: "偏印常用来讨论独立钻研和不同思路。",
};
const areaNames = {
  个人: "解析",
  恋爱: "情感",
  职场: "事业",
  家庭: "家庭",
  未来: "未来",
};
const systems = ["西方星盘", "八字", "紫微斗数", "MBTI", "盖洛普"];
const make = (label, body, source = "", tip = "") =>
  body && { label, body, source, tip };
const clean = (a) => a.filter(Boolean);
// Order follows the zodiac. These are original symbolic prompts, not observed traits.
const lunar = [
  [
    "直接说清怎么了",
    "把想问的那一句摆出来，比绕着试探更轻松",
    "你现在是在生气，还是只想先赶紧解决？",
  ],
  [
    "维持熟悉的节奏",
    "动荡时先把饭吃好、把今晚的安排定下来，可能比继续追问让人安心",
    "今晚哪些事可以照常，哪些要改？",
  ],
  [
    "有人陪你把话说完",
    "想法可能在说的过程中才变清楚。前一句还很气，后一句已经开始替对方找原因，这两句话都可以是真感受",
    "你想再讲一会儿，还是想听我帮你理一理？",
  ],
  [
    "先感觉到有人站在身边",
    "人在场、愿意陪着，可能比马上给建议重要",
    "想让我在旁边陪一会儿吗？",
  ],
  [
    "心意被明确看见",
    "做了一件费心的事之后，听到对方说出具体哪里感动，比一句笼统的感谢更有用",
    "这次你最希望我注意到哪一件事？",
  ],
  [
    "有人帮你理出下一步",
    "一件小事先有了着落，心里的混乱才容易慢慢散开",
    "哪件事我现在可以替你分担？",
  ],
  [
    "可以好好商量",
    "一句带着商量余地的话，可能比直接替你决定更让人放松",
    "我们各说一个最想保留的安排好吗？",
  ],
  [
    "先有信任，再谈细节",
    "反复追问可能让人更难开口。说过的话能否被好好保管，很值得留意",
    "哪些部分你暂时不想说？",
  ],
  [
    "换个环境喘口气",
    "绷紧时先走走或换个角度，回来再谈会更容易",
    "要不要先出去走十分钟？",
  ],
  [
    "事情有一个可靠的安排",
    "知道谁会接手、什么时候能办好，可能比一句别担心更能让人休息",
    "今天我来处理哪一步，你可以先休息？",
  ],
  [
    "保留自己消化的空间",
    "先退一点、慢慢想，很可能比当场交代所有感受更自在",
    "什么时候我再联系你比较好？",
  ],
  [
    "感受被温柔地接住",
    "对方先听懂委屈、允许停顿，才容易继续往下说",
    "先陪着你，等你想说的时候再说，好吗？",
  ],
];
const talk = [
  "先说结论，再给理由",
  "要看得见的例子和足够的考虑时间",
  "从来回讨论里找到关键信息",
  "从事情发生的背景和人的感受说起",
  "用一个有感染力的主张带出重点",
  "先拆步骤，再核对细节",
  "先把各方说法摆在一起",
  "先追问没说出口的顾虑",
  "先谈方向，再看细节能否跟上",
  "先把目标、负责人和期限写清",
  "先换个角度问问题",
  "先用画面或例子表达感觉，再找准确的词",
];
const warmth = [
  "对方愿意主动约你，喜欢就明说",
  "两个人能把普通的一天过得舒服",
  "总有新话题，聊完一个还想聊下一个",
  "对方记得你的习惯，连小事也会照顾到",
  "愿意大方表达喜欢，也看得到你的用心",
  "生活里具体的小麻烦有人记得、愿意帮",
  "商量时双方都有发言权，意见不同也讲分寸",
  "愿意谈不容易说出口的事，也能守住信任",
  "有一起探索的兴致，也留得下各自的空间",
  "答应的事情能落实，临时有变也会主动重新安排",
  "可以像朋友一样自在，也尊重彼此独立的选择",
  "有人愿意理解说不明白的情绪，也愿意主动靠近",
];
const career = [
  [
    "开新局",
    "启动新业务、应急处置",
    "在两天里把一个搁置的想法变成能试的版本",
    "一味赶进度，没留下修正时间",
  ],
  [
    "让成果可以反复用",
    "运营改进、品质管理、资源规划",
    "找出一项每周都要重复的麻烦，试一个更省事的做法，四周后看还有没有人愿意接着用",
    "每天重复做同一件事，明知道有更快的办法却不能改",
  ],
  [
    "把信息讲明白",
    "访谈、编辑、培训和跨团队沟通",
    "把一份难懂的说明讲给第一次接触的人，让他独立做完",
    "同时回应太多消息，没空整理最后结论",
  ],
  [
    "照顾持续的需求",
    "长期客户服务、社区运营和带教",
    "跟进一位使用者一周，记录他在哪一步开始能独立完成",
    "把每一次求助都变成自己的长期责任",
  ],
  [
    "让想法被看见",
    "表达、展示与团队动员",
    "做一次十分钟公开演示，隔天确认听众记住了什么",
    "把现场反响误当成长期效果",
  ],
  [
    "找出偏差并改好",
    "质量核查、研究与流程优化",
    "定位一类反复出错的原因，改一处并比较出错次数",
    "把局部改得很细，却迟迟拿不到使用反馈",
  ],
  [
    "让分歧变成能接受的选择",
    "协商、合作谈判与审美评审",
    "把两种相反要求整理成两个有代价的选项，请双方做取舍",
    "太想让每个人满意，自己的判断反而没说",
  ],
  [
    "看清风险和隐情",
    "调查、风险管理和复杂问题研究",
    "还原一次失误经过，找出最早能阻止它的环节",
    "信息不全时把假设当成事实",
  ],
  [
    "把新知识带到新场景",
    "教育、跨领域研究和市场拓展",
    "把一个新方法教给从未用过它的人，再看能否独立复用",
    "愿景很大，但缺少第一周能做完的事",
  ],
  [
    "把长期目标按期交付",
    "项目管理、组织运营和制度建设",
    "负责一次从分工到验收的完整交付，记下变动时谁有决定权",
    "责任一直增加，权限却没有跟上",
  ],
  [
    "换一种办法解决旧问题",
    "技术应用、创新试验与协作机制设计",
    "用两种做法处理同一任务，让真正使用的人挑选",
    "做法有新意，但替换成本太高",
  ],
  [
    "把复杂感受表达出来",
    "创作、体验研究和陪伴服务",
    "把一段模糊感受变成一件作品，请当事人指出最贴切和最偏离的部分",
    "投入很多共情，却没有说清结束条件",
  ],
];
const dayImage = {
  甲: "先立一个值得长期投入的方向，再决定今天做什么",
  乙: "遇到阻力时，试着换一条路线或借助合作者",
  丙: "把目标公开说清，观察谁愿意一起加入",
  丁: "把力气放在一个小而重要的细节，持续改进",
  戊: "先稳住必须有人承担的部分，再让其他环节变化",
  己: "留意谁缺什么条件，把分散的资源凑到一起",
  庚: "面对几条相互冲突的要求，先做一次明确的取舍",
  辛: "分辨两个相似做法之间的细小差别，再定标准",
  壬: "从不同地方找信息，把原本分开的资源接起来",
  癸: "先捕捉语气和细节里的变化，再慢慢确认哪里不对劲",
};
const starTheme = {
  紫微: "商量完以后谁来负责",
  天机: "原计划行不通时还能怎么做",
  太阳: "出了问题谁愿意站出来负责",
  武曲: "时间和钱要花在哪儿",
  天同: "和好之后有没有人接着把事情办完",
  廉贞: "事先约定的规矩",
  天府: "手头还剩多少时间和钱",
  太阴: "容易被忽略的日常需要",
  贪狼: "相处中的新鲜感",
  巨门: "同一句话背后的不同理解",
  天相: "意见不同时怎样商量才公平",
  天梁: "帮到哪一步该让对方自己决定",
  七杀: "来不及时先做什么",
  破军: "老办法不管用了该怎么改",
};
function chartInput(t, r, sky = {}) {
  const deg = hasSky(sky) ? sky.deg.map((n) => n % 360) : [];
  const asc =
    Number.isFinite(sky.asc) && sky.asc >= 0 && sky.asc < 360 ? sky.asc : null;
  const pos = deg.map((n) => Math.floor(n / 30));
  const mismatch = [];
  for (const [i, prefix] of [
    [1, "MO"],
    [2, "ME"],
  ]) {
    const items = t.refs[0].filter((c) => c.id.startsWith(prefix));
    if (items.length > 1) {
      mismatch.push(bodies[i]);
      pos[i] = undefined;
      continue;
    }
    const n = items[0] ? Number(items[0].id.slice(2)) - 1 : undefined;
    if (n != null && pos[i] != null && pos[i] !== n) {
      mismatch.push(bodies[i]);
      pos[i] = undefined;
    } else if (pos[i] == null && signs[n]) pos[i] = n;
  }
  const validPis = (x) =>
    Array.isArray(x) &&
    x.length === 4 &&
    x.every((y) =>
      /^[甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥]$/.test(y),
    );
  let pi = validPis(sky.pillars) ? sky.pillars : undefined;
  const tokens = r.lines[1].basis
    .match(/(?:[甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥]\s*){4}/)?.[0]
    ?.replace(/\s/g, "")
    .match(/../g);
  if (tokens && pi && tokens.join("") !== pi.join("")) {
    mismatch.push("四柱");
    pi = null;
  } else pi = pi || tokens;
  const star = palaces.map((p, i) => {
    const id = ["ZG01", "ZG09", "ZG03", "ZG10", "ZG07"][i],
      ix = t.refs[2].findIndex((c) => c.id === id);
    const found = [];
    if (ix >= 0)
      for (const c of t.refs[2].slice(ix + 1)) {
        if (!c.id.startsWith("ZX")) break;
        found.push(c.title);
      }
    const stored = sky.palaces?.[i];
    if (stored && found.length && stored !== found.join("、")) {
      mismatch.push(p);
      return "";
    }
    return (
      found.join("、") ||
      (stored === "无主星" ||
      stored?.split?.("、").every((s) => Object.hasOwn(starTheme, s))
        ? stored
        : "")
    );
  });
  const house = (i) =>
    asc == null || pos[i] == null
      ? null
      : ((pos[i] - Math.floor(asc / 30) + 12) % 12) + 1;
  const tentative = /自估|猜测|不确定|应该是|未确认|暂定|可能是/.test(
    r.lines[3].basis,
  );
  return { pos, asc, deg, pi, star, house, mismatch, tentative };
}

function chartChapters(t, r, x) {
  const { pos, asc, pi, star, house } = x;
  const [sun, m, me, v] = pos,
    moon = lunar[m],
    speaks = talk[me],
    love = warmth[v];
  const top = asc == null ? null : (Math.floor(asc / 30) + 9) % 12;
  const work = career[top];
  const dm = pi?.[2]?.[0],
    day = dayImage[dm];
  const name = (i) =>
    bodies[i] +
    signs[pos[i]] +
    "座" +
    (house(i) ? " · 第" + house(i) + "宫" : "");
  const src = (...ii) =>
    "星盘 · " +
    ii
      .filter((i) => pos[i] != null)
      .map(name)
      .join("、");
  const stars = (i) =>
    star[i] && star[i] !== "无主星"
      ? star[i]
          .split("、")
          .map((v) => starTheme[v])
          .filter(Boolean)
          .join("、")
      : "";
  const zi = (i) => "紫微 · " + palaces[i] + (i ? "宫" : "") + " · " + star[i];
  const bz = "八字 · " + pi?.[2] + "日";
  const actions = {};
  const b = { 个人: [], 恋爱: [], 职场: [], 未来: [], 家庭: [] };
  if (moon && love) {
    const similar = m % 4 === v % 4;
    b.恋爱.push(
      make(
        "让你心动的特质和疲惫时需要的陪伴",
        `让你心动的可能是${love}。当你累了，更需要${moon[0]}。${similar ? "两种期待有相通之处，最初吸引你的特质也可能在压力下给你支持。" : "擅长表达好感的人，也可能在你疲惫的时候用错力。"}`,
        src(3, 1),
      ),
    );
  }
  if (moon) {
    b.恋爱.push(
      make(
        "难过时，回应的顺序很重要",
        moon[1] +
          "。在你还没准备好接受建议时，过早的分析容易让你觉得自己在被评判。",

        src(1),
      ),
    );
    b.家庭.push(
      make(
        "家人急着出主意，可能让你更难说下去",
        `假如刚说了一句“这周有点难”，家人就开始逐条分析你做错了什么，你可能更难开口。此时你需要的也许是${moon[0]}。对方越急于替你处理，越容易错过你真正想说的那部分。`,
        src(1),
      ),
    );
    actions.恋爱 = `${m === 2 ? "情绪还没说清时，直接告诉对方“我想先讲完，等我理顺了再一起想办法”。" : "在心情平静时提前说明自己更需要的支持，比如" + moon[0] + "。"}`;
    actions.家庭 =
      "下次家人给建议前，先告诉他你今天是来分享、请教，还是需要帮忙做一件事。";
  }
  if (stars(2)) {
    b.恋爱.push(
      make(
        "计划有变时，两个人都要有选择的余地",
        `夫妻宫的传统主题落在${stars(2)}。临时改期时，提出新安排能让人放心，给双方留出拒绝的余地也同样重要。长期只靠一个人迁就，容易积累不满。`,
        zi(2),
      ),
    );
  }
  if (b.恋爱.length)
    b.恋爱.push(
      make(
        "长期相处中的冲突修复",
        "两个人吵完架，一句“我不该那么说”能让气氛缓和下来。下次又吵到同一件事，先停下来听彼此说完，才更容易让人相信那次道歉算数。单人的资料无法确定伴侣的真实想法。",
        "相处建议 · 需要双方经历",
      ),
    );
  if (speaks) {
    b.个人.push(
      make(
        "讨论中的想法容易被听成承诺",
        `你可能习惯${speaks}。讨论和承诺之间的界线容易在这里变模糊。比如你说“海边挺好”，对方已经开始订票，你却还在比较两个目的地。`,
        src(2),
      ),
    );
    actions.个人 =
      "下次讨论结束，各自写下已经定了哪一件事。两份答案不同，就找到了一处需要说清的地方。";
  }
  if (moon && speaks) {
    const opening = m % 4 === 2 && me % 4 === 3;
    b.个人.unshift(
      make(
        opening
          ? "一边说，一边才弄清自己真正介意什么"
          : "表达想法和消化情绪，有两种不同的节奏",
        opening
          ? "谈话对你可能有整理思绪的作用。最先说出口的是当时的感受，真正的原因要在来回交谈中才变清楚。对方越早给出解决办法，越容易错过重点。"
          : `你可能习惯${speaks}。轮到自己感到疲惫时，最需要的却可能是${moon[0]}。熟悉你的表达方式的人也容易忽略这种变化。`,
        src(2, 1),
      ),
    );
  }
  if (stars(0))
    b.个人.push(
      make(
        "遇到分歧时，你最在意的事",
        `${star[0]}在紫微里落在命宫。这组象征指向${stars(0)}。${star[0].includes("天相") ? "比如聚会选餐厅，你也许先顾及大家的忌口，最后才说自己想吃什么。这样能减少冲突，也容易让人误以为你没有偏好。" : star[0].includes("七杀") ? "比如出门遇到停运，你可能先提议改路线，再解释原因。能及时拿主意是好处，替同行的人决定预算却容易引起分歧。" : "在几个人临时一起做决定、事先又没有明确分工时，这种倾向可能更明显。"}`,
        zi(0),
      ),
    );
  if (day)
    b.个人.push(
      make(
        "面对难题时的第一反应",
        `八字把出生日的第一个字叫日主。你的日主是“${dm}”。借这个传统比喻，你可能倾向于${day}。${dm === "癸" ? "好处是小偏差还没扩大就能被你注意到。代价是线索太少时，一句简短的回复也可能让你想很久。" : ""}`,
        bz,
      ),
    );
  if (work) {
    const pos10 = pos
      .map((p, i) => (house(i) === 10 ? bodies[i] : ""))
      .filter(Boolean);
    const evidence =
      "星盘 · 整宫第十宫" +
      signs[top] +
      "座" +
      (pos10.length ? " · " + pos10.join("、") : "");
    b.职场.push(
      make(
        top === 1
          ? "能把一次改进变成长期成果的工作，可能更适合你"
          : `更适合发挥的方向是“${work[0]}”`,
        `这类任务常见于${work[1]}。${top === 1 ? "比如把每周都出错的交接改成一张清单，几个月后换人接手也能照常运转。能看见改善持续生效，可能比临时救场一次更让你有成就感。" : "合适的岗位需要给你足够的时间和权限去" + work[0] + "。如果这部分只能偶尔参与，日常又以重复执行为主，岗位名称再吸引人也容易让你失望。"}`,
        evidence,
      ),
    );
    b.职场.push(
      make(
        "让工作成果成为谈收入的依据",
        `从“${work[0]}”里找一个别人愿意付费的结果。${top === 1 ? "例如一间门店反复漏单，你可以整理交接步骤，比较调整前后的漏单数和补救时间。在公司里，这些记录能用来谈职责和报酬。接单时，先约好交一份流程、带一次练习，后续维护另外商量。" : "先问使用者，哪一步最浪费时间，愿意为何种变化付费。交付前约定一项能看见的变化，做完请对方验收。有人愿意再次使用或付费，才值得扩大投入。"}`,
        "收入试验 · " + evidence,
      ),
    );
    b.职场.push(
      make(
        "最容易消耗精力的工作条件",
        `尤其容易消耗精力的是${work[3]}。比如别人催你今天就交，可你连一处小改动都得等人批准。拖得越久，你越容易着急。`,
        evidence,
      ),
    );
    actions.职场 = "先" + work[2] + "。";
    b.未来.push(
      make(
        "未来半年，先分清岗位限制和方向不合",
        `围绕“${work[0]}”，有两种不同的前景。如果跟同事对调一项任务就轻松了不少，可以先谈谈以后能不能一直这么分。如果有足够自主权也不想继续做，探索其他方向会更值得。`,
        evidence,
      ),
    );
  }
  if (t.ss && !x.mismatch.includes("四柱"))
    b.职场.push(
      make(
        "分工不清，容易把意见分歧拖成返工",
        `${ten[first(t.ss)]} 例如接手一项任务时，负责提出方案的人和最终拍板的人可能不同。同事说“我看可以”，你照着做完才发现，还得等主管点头。`,

        "八字 · " + t.ss.title,
      ),
    );
  if (stars(1))
    b.职场.push(
      make(
        `工作中值得留意的是${stars(1)}`,
        `官禄宫是紫微里讨论工作的一栏。${star[1].includes("破军") ? "旧办法已经影响结果时，你可能更愿意重新安排步骤。最消耗人的情形，是被要求解决问题，却没有改变流程的权限。" : "比起听人说“我们团队气氛很好”，可以听听上一回两个人意见不同时，最后谁决定、谁来改。"}`,
        zi(1),
      ),
    );
  else if (star[1] === "无主星" && stars(0))
    b.职场.push(
      make(
        "官禄宫无主星，仍能从其他宫位看做事方式",
        `空宫只表示这里没有十四主星坐守，不能用它断定事业成败。从命宫看，你可能重视${stars(0)}。${stars(4) ? "换到新环境时，" + stars(4) + "也会成为重点。" : ""}比如临时塞进来一件急事，有人和你一起决定哪件可以明天再做，你就不用靠加班把两件事都赶完。`,
        "紫微 · 官禄宫空宫，参看命宫" + (stars(4) ? "与迁移宫" : ""),
      ),
    );
  if (stars(3))
    b.家庭.push(
      make(
        "家务和居住安排里的分工",
        "田宅宫常用来讨论居住安排。这组象征涉及" +
          stars(3) +
          "。落实到搬家和家务，清楚的分工能减少默认由一个人承担的额外负担。",

        zi(3),
      ),
    );
  if (stars(4))
    b.未来.push(
      make(
        "新机会的价值，取决于能调动的资源",
        `迁移宫谈环境变化，重点落在${stars(4)}。新环境承诺很大的发挥空间，头一个月却拿不到人手、预算或决定权，实际能做的事就会很有限。`,
        zi(4),
      ),
    );
  if (b.未来.length) {
    b.未来.push(
      make(
        "一个月后的去留标准",
        "一个月内有人持续使用成果、你也愿意继续投入，才有理由扩大范围。若只有好评却无人再用，或长期挤占休息时间，缩小投入更稳妥。",
        "行动安排 · 不预测事件",
      ),
    );
    actions.未来 =
      "先给这次尝试定一个时间上限。到期后按实际结果决定，不因已经投入就继续追加。";
  }
  return { b, actions };
}

const zodiacSelf = [
  "看到机会先动手，等到有结果再解释",
  "做决定前想知道，这件事以后还能不能维持",
  "靠提问和交换信息找到新的角度",
  "先感觉这个地方能不能让自己安心",
  "愿意为认同的事站出来表态",
  "先发现细节里的偏差，想把它改得顺手一点",
  "能看见双方立场，也想保留商量的余地",
  "在表态前想把背后的理由问透",
  "喜欢追问一件事还能走到哪里",
  "在意承诺能不能在现实条件下兑现",
  "愿意听不同意见，但希望保留自己的判断",
  "常从气氛和感受理解一件事，再找合适的表达",
];
const firstLook = [
  "有话直说、行动很快",
  "沉得住气、节奏很稳",
  "好奇、话题切换快",
  "亲切但要先熟悉环境",
  "容易被注意到、愿意出面",
  "做事仔细、要求具体",
  "好商量、愿意听两边",
  "有分寸、不轻易透露想法",
  "开放、愿意试试新鲜事",
  "目标清楚、有安排",
  "想法独立、不太按惯例来",
  "随和、容易理解别人的感受",
];
const first = (c) => c?.title.split(" ")[0];
const tags = {
  个人: "性格与表达",
  恋爱: "心动与相处",
  职场: "工作与收入",
  家庭: "家庭与边界",
  未来: "接下来半年",
};
const whySigns = [
  "自我取向",
  "情绪需要",
  "表达方式",
  "欣赏与亲近",
  "行动方式",
  "拓展机会",
  "责任与限制",
];
const zNames = ["个人风格", "工作角色", "亲密相处", "家与居住", "环境变化"];
const makeLabel = (code) =>
  ({
    ME: "西方星盘",
    MO: "西方星盘",
    ZX: "紫微斗数",
    ZG: "紫微斗数",
    SS: "八字",
    MB: "MBTI",
    CS: "盖洛普",
  })[code.slice(0, 2)];
function catalogue(x, t, sky, signals) {
  const { pos, asc, house, pi, star, deg, tentative, mismatch } = x;
  const angle = (n) =>
    signs[Math.floor(n / 30) % 12] + "座 " + (n % 30).toFixed(2) + "°";
  const panels = [];
  const tab = (title, lead, rows, note) =>
    panels.push({ title, lead, rows: clean(rows), note });
  tab(
    "生辰",
    "出生日期、时间和地点是排盘的输入。它们本身不能证明性格。",
    [
      sky.time && ["北京时间", sky.time, "采用的计算时刻"],
      sky.place && ["出生地点", sky.place, "仅用于核对地点"],
      sky.lunar && ["农历", sky.lunar, "同一天的另一种历法表示"],
      sky.solarTime && ["真太阳时", sky.solarTime, "只供东方时辰对照"],
      sky.time && [
        "计算口径",
        sky.clock === "solar" ? "真太阳时对照" : "北京时间",
        "西方星盘始终按同一个出生瞬间计算",
      ],
    ],
    sky.solarTime
      ? "钟表时间和当地太阳时属于两种记时方法。经度与当日均时差可能使时辰跨界，不能凭哪段更像自己来选时辰。"
      : "只填写生日或城市时，不推算上升、宫位或时柱。",
  );
  tab(
    "西方星盘",
    "星体表示谈什么，星座表示怎样表现，宫位表示在哪类场景里观察。",
    [
      ...bodies.map(
        (n, i) =>
          pos[i] != null && [
            n,
            deg[i] != null ? angle(deg[i]) : signs[pos[i]] + "座",
            whySigns[i] + (house(i) ? " · 第" + house(i) + "宫" : ""),
          ],
      ),
      ...(deg.length === 7 &&
      Array.isArray(sky.outer) &&
      sky.outer.length === 3 &&
      sky.outer.every((n) => Number.isFinite(n) && n >= 0 && n < 360)
        ? sky.outer.map((n, i) => [
            ["天王星", "海王星", "冥王星"][i],
            angle(n),
            ["改变与独立", "理想与想象", "深入与重塑"][i] +
              (asc != null
                ? " · 第" +
                  (((Math.floor(n / 30) - Math.floor(asc / 30) + 12) % 12) +
                    1) +
                  "宫"
                : ""),
          ])
        : []),
      asc != null && ["上升", angle(asc), "第一印象"],
      Number.isFinite(sky.mc) &&
        sky.mc >= 0 &&
        sky.mc < 360 && ["天顶", angle(sky.mc), "公众角色与职业方向"],
    ],
    "西方星盘按热带黄道与整宫制解读。宫位由上升星座起算。水星与月亮部分参考 Amy Angelo 公开工作坊的主题，解读为本工具独立编写。",
  );
  tab(
    "八字",
    "把年、月、日、时各记为两个字，就是四柱八字。日柱第一个字叫日主，是比较其他字的起点。",
    [
      ...(pi || []).map((s, i) => [
        ["年柱", "月柱", "日柱", "时柱"][i],
        s,
        [
          "出生年份，按立春划分",
          "出生月份，按节气划分",
          "日主为" + s[0],
          "对应" + s[1] + "时",
        ][i],
      ]),
      ...t.refs[1]
        .filter(() => !mismatch.includes("四柱"))
        .filter((c) => c.id.startsWith("SS"))
        .map((c) => ["十神", first(c), ten[first(c)]]),
    ],
    "十神是传统关系名称。正官谈职责和规则，正财谈可以约定的回报，不代表一定升职或赚多少钱。",
  );
  tab(
    "紫微斗数",
    "先看宫位在谈哪件事，再看主星给出什么提示。空宫只说明没有十四主星坐守。",
    star.map(
      (v, i) =>
        v && [
          palaces[i] + (i ? "宫" : ""),
          v,
          zNames[i] +
            (v === "无主星"
              ? " · 还要结合其他宫位"
              : " · " +
                v
                  .split("、")
                  .map((n) => starTheme[n])
                  .join("，")),
        ],
    ),
    "这里列出与五个生活主题有关的宫位。星名是传统象征，不能决定婚姻或职业结果。",
  );
  tab(
    "测评与自述",
    "MBTI 描述偏好，盖洛普关注常用的思考和行动方式。都需要本人提供。",
    [
      [
        "MBTI",
        t.mb
          ? first(t.mb) + (tentative ? " · 自估" : " · 已填写")
          : t.refs[3].length > 1
            ? "多份待确认"
            : "未提供",
        tentative ? "保留为候选，不参与人物推断" : "不能代替能力评估",
      ],
      [
        "盖洛普",
        t.cs.length ? t.cs.map(first).join("、") : "未提供",
        t.cs.length ? "沿用所填顺序" : "不推测排名",
      ],
      ...signals.map(([label, value]) => [label, value, "当前记录中的选择"]),
    ],
    "不会从聊天记录、称呼、职业、分组、城市或私人备注猜测人格。",
  );
  if (mismatch.length)
    panels.unshift({
      title: "需要核对",
      lead: "以下项目有多份不同记录，暂不采用，核对后再重新生成。",
      rows: [],
      note: mismatch.join("、"),
    });
  return panels;
}

function describe(t, r, sky = {}, scope, base) {
  const x = chartInput(t, r, sky),
    { pos, asc, deg, tentative, star, pi, house } = x;
  const { b, actions } = chartChapters(t, r, x);
  const labels = [
    "开始任务",
    "处理分歧",
    "恢复精力",
    "成就感",
    "压力反应",
    "安心条件",
    "半年取舍",
  ];
  const nums = [...t.h, ...t.g];
  const vals = t.inputs.slice(0, nums.filter((v) => v >= 0).length);
  const signals = nums
    .map((v, i) => (v < 0 ? null : [labels[i], vals.shift()]))
    .filter(Boolean);
  const sources = catalogue(x, t, sky, signals);
  const charted = pos.some((v) => v != null) || !!pi || star.some(Boolean);
  const cold = (charted || x.mismatch.length > 0) && !signals.length;
  const byScene = new Map(base.chapters.map((c) => [c.scene, c]));
  const [sun, m, me, v] = pos;
  const lunarName = m == null ? "" : "月亮" + signs[m] + "座";
  const venusName = v == null ? "" : "金星" + signs[v] + "座";
  const choice = signals.map((e) => e.join(" · ")).join("，");
  if (sun != null && asc != null) {
    const a = Math.floor(asc / 30);
    b.个人.splice(
      1,
      0,
      make(
        "别人最先看到的一面，和你做决定时的侧重",
        `第一次见面，你给人的印象也许是${firstLook[a]}。等到需要认真做选择，另一面才会显出来。你可能${zodiacSelf[sun]}。${house(0) === 7 ? "例如两个人约着一起旅行，你能先提方案，也会听对方怎么安排。假如对方不问意见就订好全程，哪怕行程很好，你介意的也可能是自己没有参与决定。" : "初识时的印象，只呈现了你做选择时的一部分。"}`,
        `星盘 · 上升${signs[a]}座、太阳${signs[sun]}座第${house(0)}宫`,
      ),
    );
  }
  if (house(2) === 8 && house(1) === 11) {
    b.个人.push(
      make(
        "日常越聊越有灵感，切身利益却只想私下谈",
        "月亮所在的第十一宫常联系朋友和群体，水星所在的第八宫常谈信任和共同承担的风险。你可能很享受在朋友间交换灵感，一到共同花钱、欠人情或分担责任的话题，就更重视谈话对象能保密、肯担责。话题牵涉的代价越大，信任越重要。",
        "星盘 · 月亮第十一宫、水星第八宫",
      ),
    );
  }
  if (house(3) === 6 && house(0) === 7) {
    b.恋爱.push(
      make(
        "热恋过后，日常分工会影响亲密感",
        "第七宫常谈两人怎样协商，第六宫看平日的琐事。假设两人约好轮流做饭。你忙时对方主动多做一次，可能让你很感动。但如果对方以后每次都默认你负责收拾，这份感动可能慢慢变成不满。一次体贴变成了默认分工，这个变化很容易被忽略。",
        "星盘 · 太阳第七宫、金星第六宫",
      ),
    );
  }
  if (house(5) === 10 && house(6) === 10) {
    b.职场.splice(
      1,
      0,
      make(
        "职责扩大后，最怕只增加了救火的次数",
        "木星常象征扩展，土星常象征责任。两颗星都落在代表事业的第十宫。比如从负责一家店到三家店，真正有成长空间的部分，是把有效的做法教给别人，并有权调整资源。只有范围扩大、人手和报酬不变，原先的成就感就可能变成负担。",
        "星盘 · 木星、土星同在第十宫",
      ),
    );
  }
  if (v != null && m != null) {
    const phrase = [
      ["一起行动", "想试什么时，对方愿意和你一起迈出第一步"],
      ["兑现承诺", "对方说周五来见你，就真的空出了那个晚上"],
      ["聊得投缘", "你随口讲的一件小事，对方能接着聊下去"],
      ["感受到关心", "你没开口，对方就留意到你今天有点累"],
    ][v % 4];
    const need = ["直接回应", "稳定安排", "听完再说", "先接住情绪"][m % 4];
    const detail = [
      "对方愿意直接说清自己的态度，你更容易安心。反复绕开最介意的事会让你越来越烦躁。",
      "一长串安慰未必比一个明确安排更能让你休息。把下一次见面或联系时间定下来，再看你是不是轻松了些。",
      "一个人能准时来见你，却在你刚说两句时就给了解决方案。事情也许处理得很好，你仍觉得委屈，因为最想讲的那一句还没说出口。",
      "对方急着解释原因时，你可能还在等一句“我知道那一刻你很难受”。可以请他先听你讲完。",
    ][m % 4];
    b.恋爱[0] = make(
      `${phrase[0]}容易让你心动，委屈时更希望对方${need}`,
      `${phrase[1]}，这可能会让你好感增加。遇到委屈时，你最想要的回应却可能是“${need}”。${detail}`,
      "星盘 · " + venusName + "、" + lunarName,
    );
    if (star[2] && star[2] !== "无主星" && star[2].includes("紫微")) {
      const u = b.恋爱.find((z) => z.source.startsWith("紫微"));
      if (u) {
        u.label = "你欣赏主动安排，也在意自己能改主意";
        u.body = star[2].includes("贪狼")
          ? "你也许欣赏一个能拿主意、又能让生活有点变化的人。对方主动订好一家新餐厅，这份用心很打动你。但当你累得想改期时，愿意把计划改到下周，才让这种主动保留了体贴。"
          : "彼此都有主见时，你可能尤其在意分配是否公平。比如两边都要回家过节，路程、时间和照顾家人的责任都算进去，比机械地轮流一次更容易被接受。";
      }
    }
  }
  if (pi) {
    const [year, month, day, hour] = pi;
    const stems = t.refs[1].filter((c) => c.id.startsWith("SS")).map(first);
    if (stems.includes("正官") && stems.includes("伤官")) {
      b.职场.push(
        make(
          "清楚的标准让你安心，过细的规定容易束缚你",
          "正官常象征责任和规则，伤官象征表达不同意见。两者放在一起，你可能接受“周五前核完这十笔账”，却对“每一步必须照旧做”有抵触。前一句让你清楚完成标准，后一句限制了你改进方法的空间。",
          "八字 · 正官、伤官",
        ),
      );
    }
    const branches = "子丑寅卯辰巳午未申酉戌亥";
    const times = pi
      .slice(0, 3)
      .findIndex(
        (p) =>
          Math.abs(branches.indexOf(p[1]) - branches.indexOf(hour[1])) === 6,
      );
    if (times >= 0)
      b.未来.push(
        make(
          "提前降低临时改动的代价",
          times === 2
            ? "一个常见的难题是，自己已经想好怎么做，临近交付却被要求按另一套标准重来。接下来遇到要花很久才能做完的事，先约一次中途确认。若每次修改都因为目标换了，就把改目标的时间成本单独记下来。"
            : "如果新机会与原有安排冲突，先分别写下保留旧计划和调整计划会损失什么。试一次短期替代方案，别把整个方向一次换掉。",
          `八字 · ${pi[times][1]}${hour[1]}冲 · 传统关系，不预告事件`,
        ),
      );
  }
  if (star[3] === "无主星") {
    b.家庭.push(
      make(
        "安排和跟进也是家务的一部分",
        "假如共同安排一次出行，一个人负责订票，另一个人却要查车次、催大家确认、最后还要改签。把“记着这件事”和“动手做”分开看，就很容易看清谁更累。田宅宫无主星，无法由此推断你家实际由谁承担。",
        "家庭练习 · 田宅宫无主星",
      ),
    );
  }
  if (star[3] || m != null)
    b.家庭.push(
      make(
        "分享近况和请家人帮忙，需要说清不同的界限",
        "“我已经定好了，想告诉你一声”适合分享决定。“我还在比较，想听听你的顾虑”适合邀请家人讨论。让对方知道自己能参与到哪一步，有助于减少好心越界。",
        "沟通建议 · 示例",
      ),
    );
  const known = clean([
    signals.length ? "本人回答 " + signals.length + " 项" : null,
    ...[
      pos.some((i) => i != null),
      !!pi || t.refs[1].length,
      star.some(Boolean) || t.refs[2].length,
      t.mb,
      t.cs.length,
    ].map((ok, i) =>
      ok
        ? systems[i] + (i === 3 && tentative ? "（自估，未用于推断）" : "")
        : null,
    ),
  ]);
  function itemSource(c, z) {
    if (z.source) return z;
    const match = c.sources.find(
      (s) =>
        z.body.includes(plain[s.code]) || z.body.includes("“" + s.code + "”"),
    );
    const hint = match
      ? makeLabel(match.code)
      : /紫微/.test(z.label)
        ? "紫微斗数"
        : /MBTI|测评/.test(z.label)
          ? "测评"
          : choice
            ? "已选回答与资料"
            : known.length
              ? "已填资料 · 供核对"
              : "尚未提供经历";
    return { ...z, source: hint };
  }
  const chapters = [];
  const suggestions = {
    个人: "把最擅长的一步和最费力的一步分开，优先保留前者。",
    恋爱: "用一句话说明现在需要的支持，给对方留出回应的时间。",
    职场: "把预期成果、负责人和交付时间写在一起，减少分工误解。",
    家庭: "将提醒、执行和收尾一起分配，让每个人都能独立完成自己负责的部分。",
    未来: "先做一个可以撤回的小尝试，记录时间成本和实际收益。",
  };
  const statement = (z) =>
    !/[？?]/.test(z.label + z.body) || /经历|例外/.test(z.label);

  for (const scene of Object.keys(areaNames)) {
    const c = byScene.get(scene);
    if (!c) continue;
    let rows = c.body.filter(statement).map((z) => itemSource(c, z));
    const add = b[scene];
    if (x.mismatch.length)
      rows = rows.filter(
        (z) => !/(星盘|紫微|水星|月亮|八字)/.test(z.source + z.body),
      );
    if (cold) {
      rows = add.slice();
      if (!rows.length && scene === "个人" && m != null)
        rows.push(
          make(
            "低落时更容易接受的支持",
            lunar[m][1] + "。",
            "星盘 · " + lunarName,
          ),
        );
      if (scene === "个人" && t.mb && !tentative)
        rows.push(
          make(
            "MBTI 反映的做事偏好",
            t.mb.fields.待核对的贡献 + "。这项偏好不能用来判断工作能力。",
            "MBTI · " + first(t.mb),
          ),
        );
      if (t.cs.length && ["个人", "职场"].includes(scene))
        for (const card of t.cs.slice(0, 3))
          rows.push(
            make(
              "“" + first(card) + "”带来的贡献",
              card.fields.可能贡献 + "。",
              "盖洛普 · " + first(card),
            ),
          );
      if (!rows.length)
        rows.push(
          make(
            "当前资料的解读范围",
            {
              个人: "需要一个具体做事习惯，或一项相关测评。",
              职场: "还没有职业经历或相关盘面。可以先对比最近一次很投入的任务和一次很费力的任务。",
              家庭: "没有家庭相处经历，不能推断分工或与父母的关系。",
              恋爱: "没有亲密关系的资料。单人的出生信息不能告诉我们对方的想法。",
              未来: "还不清楚希望保留什么。先选未来半年最看重的一件事，再看不同选择要花多少时间。",
            }[scene],
            "资料不足",
          ),
        );
    } else if (charted) {
      rows = rows.filter(
        (z) =>
          !z.label.includes("紫微能提示") &&
          !/借八字|水星.*可以用来/.test(z.body),
      );
      rows.push(
        ...add.filter((z) => /紫微|八字|星盘/.test(z.source)).slice(0, 3),
      );
    }
    if (x.mismatch.length)
      c.sources = c.sources.filter((s) => /^MB-|^CS-/.test(s.code));
    const used = new Set();
    rows = rows.filter((z) => z.body && !used.has(z.body) && used.add(z.body));
    chapters.push({
      ...c,
      title: areaNames[scene],
      body: rows,
      tryIt:
        (cold && actions[scene]) ||
        (c.tryIt && !/[？?]/.test(c.tryIt) ? c.tryIt : suggestions[scene]),
    });
  }
  let opening = { ...base, notes: base.notes.filter(statement) };
  if (cold) {
    const primary = chapters.find((z) => z.scene === "个人") || chapters[0];
    const firstRow = primary?.body[0];
    if (firstRow) {
      opening = {
        title: firstRow.label,
        lead: firstRow.body,
        origin: firstRow.source,
        notes: [],
        inputs: base.inputs,
      };
      if (primary.body.length > 1) primary.body.shift();
      else if (primary.body.length === 1) {
        opening.title = firstRow.label;
        opening.lead = firstRow.body;
        primary.body = [];
      }
    }
    if (
      scope === "全部" &&
      primary &&
      firstRow &&
      m != null &&
      me != null &&
      v != null
    ) {
      const needs = ["直接说清", "安排有准信", "能把话讲完", "先被理解"];
      opening.title = "想法还在整理时，你更需要" + needs[m % 4];
      opening.lead = `你也许习惯${talk[me]}。心里有事时，最希望${lunar[m][0]}。在长期相处里，你还可能很看重一件事，${warmth[v]}。`;
      if (m % 4 === 2 && me % 4 === 3) {
        opening.title = "你可能边说边理清感受，别人却把第一句话当成了结论";
        opening.lead =
          "水星在双鱼座，常用画面和感受来表达。月亮在双子座，倾向在交谈中整理情绪。比如朋友临时改了聚会时间，你说“有点麻烦”，对方马上帮你查车次。聊了几句才发现，车还赶得上，你更介意的是大家改时间前没跟你商量。";
        opening.notes = [
          make(
            "你需要的陪伴，会随着谈话进展而变化",
            `事情还没理清时，愿意多听一会儿的人可能最让你放松。等你把原因说清楚，你又会看重${warmth[v]}。前一段关系到被理解，后一段关系到信任能否积累。`,
            "解读假设 · 以当事人的明确表达为准",
          ),
        ];
      } else if (!primary.body.includes(firstRow))
        primary.body.unshift(firstRow);
      opening.origin =
        "星盘 · 水星" + signs[me] + "座、" + lunarName + "、" + venusName;
    }
    if (
      scope === "全部" &&
      !pos.some((v) => v != null) &&
      star[0] &&
      star[0] !== "无主星"
    ) {
      opening.title = star[0].includes("七杀")
        ? "遇到突发变化，你可能更快拿主意"
        : star[0].includes("天相")
          ? "你容易照顾周全，却把自己的偏好放在最后"
          : "你在集体里最先留意的事";
      const z = b.个人.find((y) => y.source.startsWith("紫微"));
      if (z && primary) {
        if (firstRow !== z && !primary.body.includes(firstRow))
          primary.body.unshift(firstRow);
        opening.lead = z.body;
        opening.origin = z.source;
        primary.body = primary.body.filter((y) => y.body !== z.body);
      }
    }
  } else {
    opening.origin = choice ? "回答 · " + choice : known.join(" · ");
  }
  if (x.mismatch.length && !charted && !signals.length) {
    opening = {
      title: "先核对不同版本的排盘",
      lead: x.mismatch.join("、") + " 有不同结果，暂不据此下判断。",
      origin: "资料冲突",
      notes: [],
      inputs: [],
    };
  }
  if (
    !charted &&
    !x.mismatch.length &&
    !signals.length &&
    tentative &&
    t.mb &&
    !t.cs.length
  ) {
    opening = {
      title: "目前只有一个待确认的类型",
      lead:
        "你填的是自估的 " +
        first(t.mb) +
        "。这条信息可以作为起点，还不足以判断性格、职业和伴侣偏好。",
      origin: "自估 · 尚未核实",
      notes: [],
      inputs: [],
    };
  }
  return {
    ...opening,
    atlas: require("./atlas.cjs").build(x, sky, dayImage, starTheme),
    angles:
      deg.length === 7 && !x.mismatch.some((name) => bodies.includes(name))
        ? deg
        : undefined,
    chapters,
    known,
    sources,
    cold,
    origin: opening.origin || "按当前资料整理",
    tentative,
    advice: chapters.map((c) =>
      make(tags[c.scene], c.tryIt, areaNames[c.scene] + " · 小练习"),
    ),
    mismatch: x.mismatch,
  };
}
module.exports = { describe, chartInput, chartChapters };
