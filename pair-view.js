const types = {
  恋爱: [
    "情侣",
    "吸引、亲密与承诺",
    "有好感、觉得安心、愿意共同承担，是三件不同的事。先看彼此怎样发出邀请，再看对方怎样回应，最后看承诺有没有落实。",
    "约会临时改期时，一方能否尽早说明，另一方能否自由表达失望。重新安排一次见面，比计算谁先发消息更有参考价值。",
  ],
  职场: [
    "职场",
    "分工、权限与反馈",
    "把合作分为提出意见、作决定、执行和验收。上下级与平级同事的权限不同，不能把没有决定权读成不愿担责。",
    "两人先各自写一次交付标准，标出有出入的地方，再确认最后由谁决定。",
  ],
  家庭: [
    "家庭",
    "照顾、分担与边界",
    "先区分谁主动求助、谁提供意见、谁承担后果。关心可以表达，涉及个人选择的事仍由当事人决定。",
    "以一次家务为例，安排、提醒、执行和收尾都算投入。把最容易漏掉的一步明确分给愿意接手的人。",
  ],
  朋友: [
    "朋友",
    "互惠、距离与信任",
    "联系频率和友谊质量要分开看。尤其留意一方需要帮忙时，另一方是否有说不的空间。",
    "一次邀请被拒绝后，观察双方是否仍能自在地联系。忙碌时少联系，不足以说明疏远。",
  ],
};
const { kinds } = require("./astro-dialogue/scripts/relations.cjs");
const { guides } = require("./astro-dialogue/scripts/role-guides.cjs");
for (const [k, g] of Object.entries(guides)) {
  types[k] = [kinds[k][0], kinds[k][1], g.lead, g.topics[0].review];
}
const esc = (x) =>
  String(x ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const list = (a, fn) => a.map(fn).join("");
const num = (i) => String(i + 1).padStart(2, "0");
function signature(p) {
  return JSON.stringify([
    p.bio?.id,
    p.bio?.name,
    p.bio?.habits,
    p.bio?.depth,
    p.rows.map((r) => r.basis),
    p.sky,
  ]);
}
function find(d, editions) {
  if (
    !d?.joined ||
    d.demo ||
    d.joint_consent !== true ||
    d.people?.length !== 2 ||
    !d.people[0].bio?.id ||
    d.people[0].bio.id === d.people[1].bio?.id
  )
    return;
  return editions
    ?.map((e) => e.pairStudy)
    .find(
      (s) =>
        s?.joint_consent === true &&
        s.relation === d.relation &&
        s.people.length === 2 &&
        s.people.every((p) =>
          d.people.some((q) => signature(p) === signature(q)),
        ),
    );
}
const map = require("./pair-map");
function navigation(chapters) {
  const groups = [
    ["相处", "相处"],
    ["星盘", "星盘"],
    ["感情", "吸引"],
    ["八字", "生辰排盘"],
    ["紫微", "紫微关系"],
    ["未来", "未来"],
    ["综合", "交叉验证"],
  ];
  const links = groups
    .map(([label, t]) => [
      label,
      chapters.findIndex(
        (c) => c.tab === t || (label === "综合" && c.tab === "综合结论"),
      ),
    ])
    .filter((x) => x[1] >= 0);
  return (
    '<nav aria-label="合盘主题">' +
    list(links, ([label, i]) => '<a href="#du-' + i + '">' + label + "</a>") +
    '<details class="duIndex"><summary>目录</summary><div>' +
    list(
      chapters,
      (c, i) =>
        '<a href="#du-' + i + '">' + num(i) + "　" + esc(c.tab) + "</a>",
    ) +
    "</div></details></nav>"
  );
}
function view(s) {
  const a = s.people.map((p) => p.bio.name),
    m = map.model(s.people, a, s.positions);
  return `<div class="duet"><div class="duHead"><div><small>兔不乖·知间　/　${types[s.relation][0]}合盘</small><h1>${esc(a[0])} <i>＆</i> ${esc(a[1])}</h1><h2>${esc(s.title)}</h2><p>${esc(s.lead)}</p></div>${m ? '<div class="duFigure">' + map.orbit(m) + "<div><b>外圈 · " + esc(a[0]) + "</b>　<b>内圈 · " + esc(a[1]) + "</b></div></div>" : ""}</div>
 ${s.focus?.length && m ? map.lens(m, s.focus, s.overview) : ""}
 <div class="duNote">${esc(s.limit)}</div>
 ${navigation(s.chapters)}
 ${list(
   s.chapters,
   (
     c,
     i,
   ) => `<section id="du-${i}"><small>${num(i)}　/　${esc(c.tab)}</small><h2>${esc(c.title)}</h2><p>${esc(c.lead)}</p>
 ${c.sides ? `<div class="duSides">${list(c.sides, (t, k) => `<div><b>${esc(a[k])}　·　${esc(t[0])}</b><p>${esc(t[1])}</p></div>`)}</div>` : ""}
 ${map.matrix(c.matrix, m, s.focus)}
 ${c.table ? `<div class="duTable">${list(c.table, (row) => `<div>${list(row, (v) => `<span>${esc(v)}</span>`)}</div>`)}</div>` : ""}
 ${list(c.items, ([l, b]) => `<article><h3>${esc(l)}</h3><p>${esc(b)}</p></article>`)}
 <div class="duRef">${esc(c.note)}</div></section>`,
 )}
 </div>`;
}
function markdown(s) {
  return [
    "# " +
      s.people.map((p) => p.bio.name).join(" × ") +
      " · " +
      types[s.relation][0] +
      "合盘",
    s.mode,
    s.title,
    s.lead,
    s.limit,
    ...(s.overview?.length
      ? [
          "## 最值得留意的差异",
          ...s.overview.map(([, t, v, step]) => "**" + t + "**　" + v + step),
        ]
      : []),
    ...(s.focus || []).flatMap((x) =>
      map.toText(
        x,
        s.people.map((p) => p.bio.name),
      ),
    ),
    ...s.chapters.flatMap((c, i) => [
      "## " + num(i) + " " + c.tab + " · " + c.title,
      c.lead,
      ...(c.sides || []).map(
        ([k, v], j) => "**" + s.people[j].bio.name + " · " + k + "**　" + v,
      ),
      ...(c.matrix || []).map((row) => row.join(" ｜ ")),
      ...(c.table || []).map((row) => row.join(" ｜ ")),
      ...c.items.map(([l, b]) => "**" + l + "**　" + b),
      c.note,
    ]),
  ].join("\n\n");
}
function standalone(s, css, scoreText = "") {
  return `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(s.people.map((p) => p.bio.name).join(" × "))} · 关系解读</title><style>body{margin:0;background:#fcf9fb}*{box-sizing:border-box}${css}</style><body>${view(s)}${scoreText ? '<div class="duet"><section style="white-space:pre-wrap;break-before:page">' + esc(scoreText) + "</section></div>" : ""}<script>(${map.bind.toString()})(document)</script></body></html>`;
}
module.exports = { view, markdown, standalone, find, types };
