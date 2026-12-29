// Read only normalized chart data. Calendar facts and interpretations stay separate.
const { bodies, signs, aspects, palaces } = require("./compare.cjs");
const { one } = require("./cn.cjs");
const { LunarUtil } = require("./cn-vendor.cjs");
const names = [...bodies, "天王星", "海王星", "冥王星", "上升", "天顶"];
const purpose = [
  "自我认同",
  "情绪与安全感",
  "思考与沟通",
  "审美与亲近",
  "行动和冲突",
  "成长与机会",
  "责任与压力",
  "改变和独立",
  "理想与想象",
  "深层投入与控制",
  "初见与应对",
  "公开角色和职业方向",
];
const drives = [
  "确认自己真正认可的选择",
  "恢复情绪上的安全感",
  "组织信息、表达想法",
  "表达喜欢、建立亲密感",
  "采取行动、维护立场",
  "发现机会、拓宽经验",
  "面对压力、建立长期秩序",
  "摆脱不合用的惯例",
  "把理想投向现实",
  "深入处理牵涉信任与掌控的事",
  "进入陌生场合",
  "建立他人能辨认的专业形象",
];
// Headings summarize a tendency. Keep the conversational phrasing in the explanation.
const signFocus = [
  "倾向于先行动再调整",
  "看重稳定和实际成效",
  "习惯在交流中理清思路",
  "更在意彼此的感受",
  "愿意主动表明立场",
  "善于发现可以改进的细节",
  "倾向于权衡不同意见",
  "想先弄清对方的动机",
  "愿意尝试不同的可能",
  "看重能否兑现承诺",
  "倾向于保留独立判断",
  "容易察觉言语之外的情绪",
];
const style = [
  [
    "先行动再修正",
    "出现分歧时，你可能很快把立场摆出来。别人还在消化消息时，太快推进容易让人来不及回应。",
  ],
  [
    "先看看上次做出来的效果，再决定要不要继续",
    "你可能更信任能反复做到的小事。熟悉的办法令人踏实，换做法前则需要看见明确收益。",
  ],
  [
    "找人聊聊，边说边比较几种办法",
    "把同一件事换几种方式讲出来，能帮你发现遗漏。信息越多时，越容易把仍在讨论的选项留到最后才定。",
  ],
  [
    "先看看自己和身边的人舒不舒服",
    "你可能很快注意到气氛的变化。太想让所有人都舒服时，自己的需求容易被放到最后。",
  ],
  [
    "先站出来说自己的想法",
    "有人愿意认真回应你的投入时，你可能更有动力。在场面需要人撑住时，别人容易忽略你也会没把握。",
  ],
  [
    "先找一处能马上改好的地方",
    "小修正带来的实际变化能让你安心。连续盯着不足，也可能让已经做到的部分显得不够好。",
  ],
  [
    "先听完两边的理由再决定",
    "你可能擅长给不同意见留出余地。顾及每方感受也会拉长决定的时间。",
  ],
  [
    "先弄清对方为什么这么说",
    "你可能愿意花时间弄清信任和承诺。信息不足时，对隐情的猜测也容易增加负担。",
  ],
  [
    "先想清为什么要做，再试试不同的办法",
    "有探索空间时你可能更容易投入。远景很吸引人，细节和时间成本却可能晚一点才被看见。",
  ],
  [
    "先想想能不能做到，再答应对方",
    "你可能先考虑长期能承担多少。别人看见的是克制，容易低估你已经付出的准备。",
  ],
  [
    "自己想一遍，试试跟别人不同的做法",
    "你可能享受有分歧也能继续合作的关系。对方期待立刻附和时，独立思考容易被误会成疏离。",
  ],
  [
    "先听语气，再慢慢想清哪句话让你在意",
    "你可能容易听懂话外的迟疑。有共鸣时也容易把自己想象的原因当成对方真实的意图。",
  ],
];
const topics = [
  "自我呈现",
  "金钱与价值",
  "学习与交流",
  "居所与归属",
  "创造与恋爱",
  "日常与工作",
  "亲密与合作",
  "共享资源与信任",
  "远行与深造",
  "事业与声誉",
  "朋友与社群",
  "独处与休整",
];
const scenes = [
  "初次见面、开始一件新事时",
  "为自己的时间定价或安排开销时",
  "解释一个想法、处理日常消息时",
  "安排住处或与家人相处时",
  "谈恋爱、创作或投入爱好时",
  "分配日常任务、维持生活节奏时",
  "和伴侣或合作者共同做决定时",
  "面对共同开支、承诺或私人信息时",
  "接触陌生观点、学习新领域时",
  "接手一份大家都盯着的工作时",
  "和朋友相处、参加团体时",
  "独处休整或在幕后准备时",
];
const examples = [
  "跟人见面之前，你可能先在心里排练怎样开始。",
  "同样一笔钱，做完就能结账，和以后每周都要帮忙修改，差别很大。",
  "同一个意思，用熟悉的生活例子解释，常比换一个术语更清楚。",
  "一处能按自己习惯使用的空间，会影响休息的质量。",
  "能自由尝试、容许作品暂时不成熟，才容易保持兴致。",
  "每天交班都得等同事回消息，哪怕只多等半小时，一周也会少掉好几个小时。",
  "一起订行程时，哪怕最后选的是同一家酒店，自己参与挑选和直接收到订单，感受也可能不同。",
  "一起出钱之前，可以先说好谁来垫付、什么时候还、临时取消怎么算。",
  "听完一节课，自己照着做一次，才知道还有哪几步没听懂。",
  "同事把事情交给你以后，如果每次都能按时拿到结果，下次遇到急事就更愿意来找你。",
  "朋友一句“这件事其实可以晚两天”，可能就让你想起自己还有别的选项。",
  "手机静音一会儿，你可能才有空想清楚刚才为什么心烦。",
];
const rulers = [4, 3, 2, 1, 0, 2, 3, 4, 5, 6, 6, 5];
const fact = (id, group, tag, label, body, source, plain) => ({
  ...(plain ? { plain } : {}),
  id,
  group,
  tag,
  label,
  body,
  source,
});
const valid = (n) => Number.isFinite(n) && n >= 0 && n < 360;
function western(x, sky) {
  const { asc, pos, deg, mismatch } = x;
  const entries = [],
    points = [],
    arcs = [],
    houses = [];
  const rising = asc == null ? null : Math.floor(asc / 30);
  const validSky =
    deg.length === 7 && !mismatch.some((m) => bodies.includes(m));
  const angles = validSky ? [...deg] : [];
  if (
    validSky &&
    Array.isArray(sky.outer) &&
    sky.outer.length === 3 &&
    sky.outer.every(valid)
  )
    angles.push(...sky.outer);
  if (asc != null) angles[10] = asc;
  if (valid(sky.mc)) angles[11] = sky.mc;
  for (const i of [0, 1, 10, 2, 3, 4, 5, 6, 11, 7, 8, 9]) {
    const n = angles[i],
      s = i < 7 ? pos[i] : valid(n) ? Math.floor(n / 30) : null;
    if (s == null) continue;
    const h = rising == null ? null : ((s - rising + 12) % 12) + 1;
    const value =
      signs[s] +
      "座" +
      (valid(n) ? " " + (n % 30).toFixed(2) + "°" : "") +
      (h ? " · 第" + h + "宫" : "");
    const source = names[i] + " · " + value;
    const body = `${names[i]}代表${purpose[i]}。${signs[s]}座强调${style[s][0]}。${h ? "这一点在" + scenes[h - 1] + "更容易显出来。" : ""}${style[s][1]}${h ? examples[h - 1] : ""}${i >= 7 && i <= 9 ? "这颗星移动缓慢，星座位置由同一时期出生的许多人共有，个人差别还要看宫位与相位。" : ""}`;
    const titles = [
      "做重要选择时",
      "情绪起伏时",
      "组织思路时",
      "表达好感时",
      "采取行动时",
      "面对新机会时",
      "面对责任时",
      "想改变现状时",
      "被理想打动时",
      "投入很深时",
      "进入新环境时",
      "建立职业口碑时",
    ];
    entries.push(
      fact(
        "p" + i,
        "星体与轴点",
        names[i] + " · " + purpose[i],
        titles[i] + "，" + signFocus[s],
        body,
        source,
        titles[i] + "，你可能会" + style[s][0] + "。",
      ),
    );
    points.push({ i, n, s, h, value });
  }
  if (!points.length) return null;
  const inSign = points.filter((p) => p.i < 10),
    core = [0, 1, 10].map((i) => points.find((p) => p.i === i)).filter(Boolean);
  const headline =
    core.length === 3
      ? `太阳${signs[core[0].s]}、月亮${signs[core[1].s]}、上升${signs[rising]}`
      : "本次可读的星体与轴点";
  const ruler = points.find((p) => p.i === rulers[rising]);
  const line =
    core.length === 3
      ? `刚接触新环境时，你给人的第一印象可能是${style[rising][0]}。轮到自己做重要决定，你更愿意${style[pos[0]][0]}。情绪累积时，月亮${signs[pos[1]]}又强调${style[pos[1]][0]}。${ruler ? "上升星座的守护星" + names[ruler.i] + "落入第" + ruler.h + "宫，这让「" + topics[ruler.h - 1] + "」成为一个具体场景。" + examples[ruler.h - 1] : ""}`
      : points
          .map((p) => `${drives[p.i]}时，你可能更倾向${style[p.s][0]}`)
          .join("。") + "。";
  const scope = !validSky
    ? "依据已有位置解读，缺少可一致核对的完整黄经，未计算相位。"
    : angles[7] == null
      ? "当前记录只含七曜，外行星未参与解读。"
      : "十星本命盘 · 七曜与天王星、海王星、冥王星";
  if (rising != null) {
    for (let j = 0; j < 12; j++) {
      const s = (rising + j) % 12,
        lord = rulers[s],
        dest = points.find((p) => p.i === lord),
        inside = inSign.filter((p) => p.h === j + 1).map((p) => names[p.i]);
      if (!dest) continue;
      const h = dest.h;
      houses.push({ s, h: j + 1, lord, inside });
      const land =
        h === j + 1
          ? "宫主星回到本宫，这个主题容易直接表现出来。"
          : `宫主星落在第${h}宫，把「${topics[j]}」和「${topics[h - 1]}」连在一起。${examples[h - 1]}`;
      entries.push(
        fact(
          "h" + (j + 1),
          "十二宫与宫主星",
          "第" + (j + 1) + "宫 · " + topics[j],
          inside.length
            ? inside.join("、") + "在这里"
            : "由" + names[lord] + "带出主题",
          `${scenes[j]}，你可能会${style[s][0]}。${land}`,
          `${signs[s]}座 · 宫主${names[lord]}在第${h}宫`,
        ),
      );
    }
  }
  const relations = {
    0: "两种倾向容易同时出现，一方面的需要也会放大另一面。",
    60: "两者有互相帮助的空间，通常需要主动把它们用在同一件事上。",
    90: "忙着顾一头时，另一头就容易被落下。",
    120: "两种倾向比较容易自然配合，顺手的做法也容易被当成理所当然。",
    180: "两端的需要都很明显，互动时容易把其中一端交给别人承担。",
  };
  if (validSky)
    for (let i = 0; i < 10; i++)
      for (let j = i + 1; j < 12; j++) {
        if (!valid(angles[i]) || !valid(angles[j])) continue;
        const a = Math.abs(((angles[i] - angles[j] + 540) % 360) - 180);
        const target = [0, 60, 90, 120, 180].find((v) => Math.abs(a - v) <= 3);
        if (target == null) continue;
        const delta = Math.abs(a - target);
        const dist = Math.abs(
          Math.floor(angles[i] / 30) - Math.floor(angles[j] / 30),
        );
        const off = Math.min(dist, 12 - dist) * 30 !== target;
        arcs.push({ i, j, target, delta });
        entries.push(
          fact(
            "a" + i + "-" + j,
            "主要相位",
            names[i] + " × " + names[j] + " · " + aspects[target],
            purpose[i] + "与" + purpose[j],
            `${names[i]}对应${drives[i]}，${names[j]}对应${drives[j]}。${relations[target]}${off ? "这里按度数入相，按整星座不构成同一种关系，解读权重较低。" : ""}`,
            `夹角 ${a.toFixed(2)}° · 距 ${target}° 差 ${delta.toFixed(2)}°`,
          ),
        );
      }
  return {
    key: "west",
    title: "西方星盘",
    scope,
    caption: headline,
    summary: fact(
      "core",
      "",
      "组合解读",
      core.length === 3
        ? "外在表现、内心需要和自己的选择"
        : "从已经提供的位置开始",
      line,
      points
        .filter((p) => [0, 1, 10].includes(p.i))
        .map((p) => names[p.i] + signs[p.s])
        .join(" · "),
    ),
    entries,
    chart: { points, arcs, houses, asc },
    note:
      scope +
      "　采用热带黄道、整宫制及传统宫主星。空宫指没有列出的行星落入，仍可读宫主星。主要相位只计合、六合、刑、拱、冲，容许度统一取 3°。轴点不相互配对。",
  };
}

const elements = "木火土金水",
  tg = "甲乙丙丁戊己庚辛壬癸",
  dz = "子丑寅卯辰巳午未申酉戌亥";
const element = (c) =>
  tg.includes(c)
    ? elements[Math.floor(tg.indexOf(c) / 2)]
    : "水土木木土火火土金金土水"[dz.indexOf(c)];
const gods = {
  正印: "先找人请教，或找一个做好的例子照着试",
  偏印: "自己查资料，试着找出别人没想到的原因",
  比肩: "商量好怎么分工，把自己的那份独立做完",
  劫财: "合作前先讲好谁出多少钱，最后怎么分",
  食神: "把自己会的事一步步讲给别人听",
  伤官: "指出不合用的惯例，提出更直接的解决办法",
  正财: "提前讲清做多少事、拿多少钱",
  偏财: "看看谁能帮忙、手上还有多少钱能用",
  正官: "先弄清谁负责什么、做到哪一步才算完成",
  七杀: "时间不够时，先保住最要紧的那件事",
};
const pillarNames = ["年柱", "月柱", "日柱", "时柱"];
const periods = [
  "外部环境与早期接触的规则",
  "季节与日常做事的环境",
  "自己的立场与亲密生活",
  "长期投入与成果",
];
function four(pi, dayImage) {
  if (!pi?.length) return null;
  const day = pi[2][0],
    god = (g) => LunarUtil.SHI_SHEN[day + g],
    month = pi[1][1];
  const pillars = pi.map(([a, b], i) => ({
    name: pillarNames[i],
    a,
    b,
    role: i === 2 ? "日主" : god(a),
    hidden: LunarUtil.ZHI_HIDE_GAN[b].map((g) => [g, god(g)]),
  }));
  const count = [...elements].map((e) => [
    e,
    [...pi.join("")].filter((c) => element(c) === e).length,
  ]);
  const entries = pillars.map(({ a, b, role, hidden, name }, i) => {
    const g = hidden[0][1];
    return fact(
      "b" + i,
      "逐柱解读",
      name + " · " + a + b,
      periods[i],
      (i === 2
        ? `${day}是比较其他七字的起点，传统上用它比喻${dayImage[day]}。`
        : `天干${a}对${day}日主来说是${role}，可以理解成${gods[role]}。`) +
        `地支${b}的本气是${hidden[0][0]}，对应${g}。${g === role ? "上下都指向相同的主题，这种做法在这里尤其突出。" : "这一层更强调" + gods[g] + "。"}`,
      role + " · 藏干 " + hidden.map((v) => v.join(" ")).join("、"),
      "遇到事情，你可能会" + gods[i === 2 ? g : role] + "。",
    );
  });
  const m = pillars[1].hidden[0];
  entries.push(
    fact(
      "season",
      "结构与取舍",
      "月令 · " + month + "月",
      "季节和表面的做法需要分开读",
      `月令就是出生月份的地支。${month}月以${m[0]}${element(m[0])}为本气，按${day}日主换算为${m[1]}，表示${gods[m[1]]}。月干则是${pillars[1].role}。单凭其中一项，无法判定格局高低或喜用。`,
      "月支本气 " + m.join(" · ") + " / 月干 " + pillars[1].role,
    ),
  );
  const missing = count.filter(([e, n]) => !n).map(([e]) => e);
  const hidden = [
    ...new Set(pillars.flatMap((t) => t.hidden.map(([g]) => element(g)))),
  ].filter((e) => missing.includes(e));
  entries.push(
    fact(
      "elements",
      "结构与取舍",
      "五行分布",
      "明字与藏干反映不同层次",
      `按天干五行与地支本气计数，${count.map(([e, n]) => e + n).join("、")}。${missing.length ? missing.join("、") + "未出现在这八个明字里。" : "五种元素都有出现。"}${hidden.length ? "藏干里仍有" + hidden.join("、") + "，所以不能直接说八字里完全没有它。" : ""}月令、通根和组合都会改变传统旺衰判断，字数不能直接换算成强弱、幸运颜色或职业排名。`,
      "四干四支 · 藏干另列",
    ),
  );
  for (let i = 0; i < 3; i++)
    for (let j = i + 1; j < 4; j++) {
      const a = pi[i],
        b = pi[j],
        src = pillarNames[i] + " × " + pillarNames[j];
      if (Math.abs(tg.indexOf(a[0]) - tg.indexOf(b[0])) === 5)
        entries.push(
          fact(
            "t" + i + j,
            "结构与取舍",
            "天干相合 · " + a[0] + b[0],
            "两种要求容易被放在一起考虑",
            periods[i] +
              "和" +
              periods[j] +
              "之间存在合的关系。合可以用来描述彼此牵连。仅凭两字相合，不能断定已经合化为另一种五行。",
            src,
          ),
        );
      const diff = Math.abs(dz.indexOf(a[1]) - dz.indexOf(b[1]));
      const link =
        diff === 6
          ? "冲"
          : (dz.indexOf(a[1]) + dz.indexOf(b[1])) % 12 === 1
            ? "合"
            : null;
      if (link)
        entries.push(
          fact(
            "d" + i + j,
            "结构与取舍",
            "地支相" + link + " · " + a[1] + b[1],
            link === "冲"
              ? "两边节奏不同，容易需要重新分配精力"
              : "两方面的安排容易互相牵动",
            `${periods[i]}与${periods[j]}是这组地支关联的两个主题。${link === "冲" ? "一边出现变化时，原有节奏也可能需要调整。相冲是传统位置关系，不能预告分手、搬家或其他事件。" : "一个选择可能同时牵动两种责任，需要把各自代价分开。相合并不保证事情顺利。"}`,
            src,
          ),
        );
    }
  const branches = pi.map((t) => t[1]);
  for (const [set, e] of [
    ["寅卯辰", "木"],
    ["巳午未", "火"],
    ["申酉戌", "金"],
    ["亥子丑", "水"],
  ]) {
    if ([...set].every((c) => branches.includes(c)))
      entries.push(
        fact(
          "direction",
          "结构与取舍",
          "地支三会 · " + set,
          "三个地支指向同一季节的" + e + "气",
          `${set}是连续三个季节月的地支，传统上合看为${e}的三会。相对日主${day}，${e}对应${[
            ...tg,
          ]
            .filter((c) => element(c) === e)
            .map(god)
            .join(
              "和",
            )}。三支齐备是盘面事实，实际力量还要考虑季节、位置及其他干支，不能按出现次数加分。`,
          set + " · " + e,
        ),
      );
  }
  return {
    key: "bazi",
    title: "八字",
    caption: pi.join("　"),
    summary: fact(
      "core",
      "",
      "日主与月令",
      day + element(day) + "日主，生在" + month + "月",
      `${day}是出生日的天干。用传统意象表达，你可能习惯${dayImage[day]}。月令的主线是${m[1]}，侧重${gods[m[1]]}。`,
      "日柱 " + pi[2] + " · 月柱 " + pi[1],
    ),
    entries,
    chart: { pillars, count },
    note: "十神表示其他天干与日主的生克和阴阳关系。本页以月令和四柱为主，展示天干五合、地支六合与六冲，不以数量断旺衰。",
  };
}
function recover(sky, x) {
  if (!x.pi || !sky.time || x.mismatch.some((k) => palaces.includes(k))) return;
  const [date, clock] = String(sky.time).split(" ");
  const time =
    sky.clock === "solar"
      ? String(sky.solarTime || "").match(/\d\d:\d\d(?::\d\d)?/)?.[0]
      : clock;
  if (!time) return;
  try {
    const res = one({ date, time, exact: true });
    const plan = res.方案.find(
      (p) =>
        (!sky.day || p.日界 === sky.day) &&
        p.四柱.map((v) => v.干支).join("") === x.pi.join(""),
    );
    if (!plan) return;
    const chart = plan.紫微.find(
      (z) =>
        (!sky.leap || z.闰法 === sky.leap) &&
        palaces.every((name, i) => {
          const row = z.十二宫.find((p) => p.宫 === name);
          return (
            !x.star[i] ||
            x.star[i] ===
              (row.主.map((s) => s.split("·")[0]).join("、") || "无主星")
          );
        }),
    );
    return { res, chart, time };
  } catch {
    return;
  }
}
const ziTopic = {
  命宫: "习惯与处事",
  兄弟: "手足和同辈",
  夫妻: "亲密关系",
  子女: "养育与传承",
  财帛: "金钱与资源",
  疾厄: "忙完以后怎么休息",
  迁移: "环境转换",
  仆役: "伙伴和团队",
  官禄: "工作角色",
  田宅: "居住与家务",
  福德: "内在满足",
  父母: "长辈与支持",
};
const ziScene = {
  命宫: "刚加入一群人时，往往先显出你处理分歧的方式。",
  兄弟: "同辈一起分摊费用或照料家人时，事前说清分工可以减少旧账。",
  夫妻: "约好出门时一方想改期，另一方愿不愿意商量，比平时说多少句“都听你的”更能看出两人怎么相处。",
  子女: "带新人或照顾晚辈时，留出独立尝试的空间也很重要。不能据此推测生育。",
  财帛: "比如一笔钱到账，先付固定开销还是先留一笔备用，各人做法不同。收入还得看市场和合同。",
  疾厄: "这里只讨论日常照顾和休整，不推断疾病、寿命或治疗需要。",
  迁移: "接手陌生任务比日常熟练工作更容易显出这一面。",
  仆役: "一次帮同事值了班，下个月排班时，对方可能以为你还会来。",
  官禄: "比如两件急事撞到一起，能自己排先后，和每次都得等领导回话，做起来就很不一样。",
  田宅: "同住以后，谁记得买纸巾、谁预约修水管，这些小事也得有人管。",
  福德: "独处时能否放下外在评价，会影响休息的质量。",
  父母: "收到长辈的建议时，接受帮助和保留自己的决定权可以同时成立。",
};
const changes = {
  禄: "传统上强调资源和便利，适合留意容易得到的支持。",
  权: "强调承担与主导，越需要负责，越需要相应的决定权。",
  科: "强调经验整理与声誉，清楚地说明过程更容易积累信任。",
  忌: "强调容易反复牵挂的地方，含义不等于坏事。",
};
function purple(z, star, theme) {
  const list =
    z?.十二宫 ||
    star.flatMap((v, i) =>
      v
        ? [
            {
              宫: palaces[i],
              干支: "",
              主: v === "无主星" ? [] : v.split("、"),
            },
          ]
        : [],
    );
  if (!list.length) return null;
  const ps = list.map((p) => ({
    name: p.宫,
    sign: p.干支,
    stars: p.主.map((v) => v.split("·")[0]),
    near: p.会照及对宫 || [],
    body: !!z && p.干支[1] === z.身,
  }));
  const get = (name) => ps.find((p) => p.name === name);
  const entries = [];
  for (const name of [
    "命宫",
    "迁移",
    "官禄",
    "财帛",
    "夫妻",
    "福德",
    "田宅",
    "父母",
    "兄弟",
    "仆役",
    "子女",
    "疾厄",
  ]) {
    const p = get(name);
    if (!p) continue;
    const opposite = get(p.near[2]);
    const ns = p.stars.length ? p.stars : opposite?.stars || [];
    const lead = p.stars.length
      ? ""
      : opposite
        ? `这里没有十四主星坐守。参看对宫${opposite.name}的${ns.join("、")}，只作为补充。`
        : "没有主星坐守，需结合对宫与会照，不能由空宫断定结果。";
    const link = ns.map((s) => s + "侧重" + theme[s]).join("，");
    entries.push(
      fact(
        "z" + name,
        "十二宫",
        name + (name === "命宫" ? "" : "宫") + " · " + ziTopic[name],
        (p.stars.join("、") || "空宫") + (p.body ? " · 身宫在此" : ""),
        lead + (link ? link + "。" : "") + ziScene[name],
        (
          p.sign +
          " " +
          (p.near.length
            ? "三合 " + p.near.slice(0, 2).join("、") + " · 对宫 " + p.near[2]
            : "")
        ).trim(),
        name === "疾厄" || !ns.length
          ? ziScene[name]
          : ({
              命宫: "和人意见不同时",
              夫妻: "两个人一起做决定时",
              财帛: "几个人一起出钱时",
              迁移: "换到新环境时",
              官禄: "接一件新任务时",
              田宅: "和家人住在一起时",
            }[name] || ziTopic[name]) +
              "，可以留意" +
              ns.map((st) => theme[st]).join("，还有") +
              "。",
      ),
    );
  }
  for (const row of z?.生年四化 || []) {
    const [k, n, name] = row.split(/[·→]/);
    entries.push(
      fact(
        "f" + k,
        "生年四化",
        n + "化" + k,
        "落在" + name + " · " + ziTopic[name],
        changes[k] +
          (theme[n] ? n + "对应" + theme[n] + "。" : "") +
          ziScene[name],
        z.年 + "年 · " + row,
      ),
    );
  }
  const body = ps.find((p) => p.body);
  return {
    key: "zi",
    title: "紫微斗数",
    caption: z ? `命宫在${z.命} · 身宫在${z.身} · ${z.局}` : "已提供的宫位",
    summary: fact(
      "core",
      "",
      "命身合读",
      z
        ? `命宫${get("命宫").stars.join("、") || "无主星"}，身宫落在${body.name}`
        : "从已确认的宫位读起",
      z
        ? `命宫侧重平常面对事情的方式，身宫常用来谈精力具体投向哪里。身宫落在${body.name}，传统上强调${ziTopic[body.name]}。${ziScene[body.name]}`
        : "现有记录只支持下方宫位，缺少可复核的完整排盘，其他宫位暂不推断。",
      z ? "本命盘 · " + z.年 : "已填资料",
    ),
    entries,
    chart: { ps },
    note: "空宫表示没有十四主星坐守。三合是相距四宫的两处，对宫是正对的一宫，合起来看相关主题。四化使用本命年干，不推断流年事件。",
  };
}

function build(x, sky, dayImage, theme) {
  const v = recover(sky, x),
    west = western(x, sky),
    ba = four(x.pi, dayImage),
    zi = purple(v?.chart, x.star, theme);
  const sections = [west, ba, zi].filter(Boolean);
  const entries = [];
  if (v)
    entries.push(
      fact(
        "date",
        "历法换算",
        "公历与农历",
        v.res.农历,
        `出生时刻在${v.res.前节.split(" ")[0]}之后、${v.res.后节.split(" ")[0]}之前。八字按节气划月，因此月柱为${x.pi[1]}。紫微使用农历月、日和时辰安命宫，两个体系的月份分界可以不同。`,
        v.res.前节 + " 至 " + v.res.后节,
      ),
    );
  if (sky.time && x.pi)
    entries.push(
      fact(
        "clock",
        "历法换算",
        "时柱与日界",
        x.pi[3] + "时 · " + (sky.clock === "solar" ? "真太阳时" : "北京时间"),
        `时支${x.pi[3][1]}表示传统的两小时区间。时干${x.pi[3][0]}由日干${x.pi[2][0]}和时支一起排出。${sky.day ? "本次八字采用" + sky.day + "换日。" : ""}${sky.solarTime ? "当地太阳时还要考虑经度与均时差。选择另一种记时方式时，时柱及紫微宫位可能变化，西方星盘仍使用同一出生瞬间。" : ""}`,
        sky.time + (sky.solarTime ? " · 当地太阳时 " + sky.solarTime : ""),
      ),
    );
  return { sections, birth: entries };
}
module.exports = { build, names, element, gods };
