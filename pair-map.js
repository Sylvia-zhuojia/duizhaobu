const zodiac =
  "白羊 金牛 双子 巨蟹 狮子 处女 天秤 天蝎 射手 摩羯 水瓶 双鱼".split(" ");
const names = "太阳 月亮 水星 金星 火星 木星 土星".split(" ");
const themes = [
  "自己想做的事",
  "情绪上的需要",
  "想说的话",
  "喜欢的相处方式",
  "准备采取的行动",
  "值得尝试的机会",
  "不能轻易打破的约定",
];
const styles = [
  "直接说出来，先试一次",
  "给自己一点时间，按熟悉的节奏来",
  "边聊边理清头绪",
  "先和信得过的人商量",
  "直接展示自己花了心思的地方",
  "把细节一项项理顺",
  "把彼此的意见摆在一起比较",
  "留到私下再谈，先弄清缘由",
  "先看看还有哪些选择",
  "排好先后，再一步步兑现",
  "保留自己的做法，也留给对方空间",
  "从语气和当时的感受说起",
];
const readings = {
  同座: "落在同一星座。看上去很像的回应，可能各有用意。比如两人都说“我来”，可以先分清谁想试一试、谁已经决定接手。",
  六合: "两个星座相隔两格。可以从一个小邀请看配合，比如一个人提议，另一个人愿意接下一步，也能自在地说这次不方便。",
  拱: "两个星座相隔四格，属于同一种元素。顺手的事最容易被当成理所当然。留意一次默契配合后，两个人是否都觉得轻松。",
  刑: "两个星座相隔三格。可以留意双方是不是在用不同的标准谈同一件事，比如一个人以为说清了理由，另一个人还在等具体安排。",
  对冲: "两个星座在圆盘两端。放在一起看，先分清谁需要什么。比如一个人想马上处理，另一个人想先缓一缓，两件事可以分开安排。",
  "—": "相隔一格或五格，超出这里列出的五类位置关系。仅凭这格无法判断两人相处是否顺利。",
};
const esc = (x) =>
  String(x ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
function model(people, labels, positions) {
  const signs =
    positions ||
    people.map((p) => p.sky?.deg?.map((x) => zodiac[Math.floor(x / 30) % 12]));
  if (
    signs.length !== 2 ||
    !signs.every((s) => s?.length === 7 && s.every((t) => zodiac.includes(t)))
  )
    return;
  return { labels, signs };
}
function line(m, k, i, short = false) {
  const s = m.signs[k][i];
  return (
    (short ? "" : m.labels[k] + " · " + names[i] + s + "　") +
    "谈到" +
    themes[i] +
    "，可能更愿意" +
    styles[zodiac.indexOf(s)] +
    "。"
  );
}
function matrix(grid, m, focus = []) {
  if (!grid?.length) return "";
  const title = (i, j, v) =>
    m
      ? m.labels[0] +
        "的" +
        names[i] +
        m.signs[0][i] +
        " × " +
        m.labels[1] +
        "的" +
        names[j] +
        m.signs[1][j] +
        " · " +
        v
      : v;
  const cells = grid
    .map(
      (row, r) =>
        "<div>" +
        row
          .map((v, c) => {
            if (!r || !c || !m)
              return (
                '<span data-cell="' +
                esc(v) +
                '">' +
                esc(!r && !c ? "A / B" : v) +
                "</span>"
              );
            const i = r - 1,
              j = c - 1,
              extra = focus.find((x) => x.at?.[0] === i && x.at[1] === j);
            const tips = [
              title(i, j, v),
              line(m, 0, i),
              line(m, 1, j),
              readings[v],
              extra?.text,
            ];
            return (
              '<button type="button" aria-pressed="false" data-cell="' +
              esc(v) +
              '" aria-label="' +
              esc(tips[0]) +
              '" data-read="' +
              esc(JSON.stringify(tips)) +
              '">' +
              esc(v) +
              "</button>"
            );
          })
          .join("") +
        "</div>",
    )
    .join("");
  return (
    (m
      ? '<div class="duKey">行 A · ' +
        esc(m.labels[0]) +
        "　/　列 B · " +
        esc(m.labels[1]) +
        "　 · 点格子看解释</div>"
      : "") +
    '<div class="duMatrix" role="group" aria-label="双方七曜整座关系">' +
    cells +
    "</div>" +
    (m ? '<div class="duRead" aria-live="polite"></div>' : "")
  );
}
function orbit(m) {
  // Sector counts, not invented birth longitudes or house cusps.
  const point = (n, r) =>
    [
      160 + Math.sin((n * Math.PI) / 6) * r,
      160 - Math.cos((n * Math.PI) / 6) * r,
    ].map((v) => +v.toFixed(2));
  let art = "";
  for (let n = 0; n < 12; n++) {
    const [x, y] = point(n, 133);
    art +=
      '<path stroke="#d8c7cd" d="M' +
      point(n - 0.5, 66) +
      "L" +
      point(n - 0.5, 150) +
      '"/><text x="' +
      x +
      '" y="' +
      (y + 4) +
      '">' +
      zodiac[n] +
      "</text>";
    m.signs.forEach((signs, k) => {
      const count = signs.filter((t) => t === zodiac[n]).length;
      const [cx, cy] = point(n, k ? 78 : 103);
      art +=
        '<circle cx="' +
        cx +
        '" cy="' +
        cy +
        '" r="' +
        (count ? 10 : 2) +
        '" fill="' +
        (count ? (k ? "#7662ad" : "#c4476b") : "#e2d8dd") +
        '"/>';
      if (count)
        art +=
          '<text x="' +
          cx +
          '" y="' +
          (cy + 4) +
          '" fill="white">' +
          count +
          "</text>";
    });
  }
  return (
    '<svg tabindex="0" class="duOrbit" viewBox="0 0 320 320" role="img" aria-label="双方七曜在十二星座的数量分布"><g fill="#fff" fill-opacity=".62" stroke="#decbd2">' +
    [152, 118, 91, 65]
      .map((r) => '<circle cx="160" cy="160" r="' + r + '"/>')
      .join("") +
    '</g><g text-anchor="middle" fill="#644456">' +
    art +
    '<text x="160" y="155" font-size="16">七曜分布</text><text x="160" y="177" fill="#856573">每座星体数</text></g></svg>'
  );
}
const { scenes, fromHabits } = require("./pair-dialogue");
function speaker(x, labels, i) {
  if (!x.personal && !x.fixedRoles) return x.roles[i];
  return labels[i] + (x.roles ? " · " + x.roles[i] : "");
}
function advice(x, labels) {
  const who = (i) => esc(speaker(x, labels, i));
  return `<div class="duSplit"><span>${x.personal || x.fixedRoles ? "双方可能的想法" : "换位理解 · 角色可互换"}</span><div class="duSides">${x.thoughts.map((t, i) => `<div><b>${who(i)}</b><p>「${esc(t)}」</p></div>`).join("")}</div></div>
 <div class="duReason"><h4>分歧怎么变成误会</h4><p>${esc(x.risk)}</p>
 <h4>另一种可能</h4><p>${esc(x.alternative)}</p></div>
 <div class="duRepair"><h4>可以这样说</h4>${x.words.map((w, i) => `<p><b>${who(i)}</b><span>${esc(w)}</span></p>`).join("")}
 <h4>下一步怎么做</h4><p>${esc(x.review)}</p></div>`;
}
function toText(x, labels) {
  const head = ["## " + x.tag + " · " + x.title, x.text];
  if (!x.thoughts)
    return [
      ...head,
      ...x.sides.map((v, k) => labels[k] + "　" + v),
      x.try,
      x.basis,
    ];
  return [
    ...head,
    x.personal || x.fixedRoles
      ? "**双方可能的想法 · 情境推演**"
      : "**换位理解 · 角色可互换**",
    ...x.thoughts.map((v, i) => speaker(x, labels, i) + "　「" + v + "」"),
    "**分歧怎么变成误会**　" + x.risk,
    "**另一种可能**　" + x.alternative,
    "**可以这样说**",
    ...x.words.map((v, i) => speaker(x, labels, i) + "　" + v),
    "**下一步怎么做**　" + x.review,
    x.basis,
  ];
}
function overview(rows, focus) {
  if (!rows?.length) return "";
  return (
    '<div class="duCompare"><h3>最值得留意的差异</h3><p>以下是可能的互动，示例对白并非本人原话。</p>' +
    rows
      .map(([tag, title, contrast, move]) => {
        const index = focus.findIndex((x) => x.tag === tag);
        return `<button type="button" data-jump="${index}"><b>${esc(title)}</b><span>${esc(contrast)}<em>${esc(move)}</em></span><i aria-hidden="true">›</i></button>`;
      })
      .join("") +
    "</div>"
  );
}
function lens(m, focus, rows) {
  return (
    overview(rows, focus) +
    '<div class="duLens"><div class="duChoices" role="group" aria-label="切换解读主题">' +
    focus
      .map(
        (x, i) =>
          '<button type="button" aria-pressed="' +
          (i === 0) +
          '">' +
          esc(x.tag) +
          "</button>",
      )
      .join("") +
    "</div>" +
    focus
      .map(
        (
          x,
          i,
        ) => `<div class="duStory" ${i ? "hidden" : ""}><small>${esc(x.tag)} · 情境推演</small><h3>${esc(x.title)}</h3><p>${esc(x.text)}</p>
     ${x.thoughts ? advice(x, m.labels) : '<div class="duSides">' + x.sides.map((v, k) => "<div><b>" + esc(m.labels[k]) + "</b><p>" + esc(v) + "</p></div>").join("") + '</div><p class="duTry">' + esc(x.try) + "</p>"}
     <div class="duBasis">${esc(x.basis)}</div></div>`,
      )
      .join("") +
    "</div>"
  );
}
function quick(m, grid, relation) {
  return m ? lens(m, topicsFor(m, grid, relation)) : "";
}
function general(d, r, asText = false) {
  const m = model(d.people, r.names);
  const cards = cardsFor(r, m);
  if (asText) return cards.flatMap((x) => toText(x, r.names)).join("\n\n");
  return lens({ labels: r.names }, cards);
}
function cardsFor(r, m) {
  const guide = require("./astro-dialogue/scripts/role-guides.cjs").guides[r.relation],
    habits = fromHabits(r.rows);
  return guide
    ? [...guide.topics, ...habits]
    : [...habits, ...topicsFor(m, r.matrix, r.relation)];
}
function topicsFor(m, grid, relation) {
  const topics =
    relation === "恋爱"
      ? [
          ["吸引", 4, 3],
          ["回应", 1, 2],
          ["沟通", 2, 2],
          ["承诺", 6, 6],
          ["亲密", 3, 1],
          ["玩乐", 5, 4],
        ]
      : [
          ["协作", 4, 0],
          ["支持", 1, 2],
          ["沟通", 2, 2],
          ["边界", 6, 6],
        ];
  return topics.map(([tag, i, j], n) => {
    const value = grid?.[i + 1]?.[j + 1];
    return {
      tag,
      title: {
        吸引: "一次邀约，藏着两个人喜欢的节奏",
        回应: "有人希望被听懂，有人希望先缓一缓",
        沟通: "同一句「可以」，可能离答应还差一步",
        承诺: "临时有变时，谁来把约定接下去",
        亲密: "被照顾和被理解，可能发生在不同的时刻",
        玩乐: "尽兴的关键，有时是知道何时停下来",
        协作: "把一个人的想法交给另一个人推进",
        支持: "留出选择，帮忙才不容易添乱",
        边界: "约定有变化时，重新商量谁来负责",
      }[tag],
      text: [
        relation === "恋爱"
          ? "假如一方精心安排了整天的约会，另一方最喜欢的却是最后随意散步的半小时。想分清对方喜欢什么，留意下次对方主动提起的是哪一段。"
          : "假如一方刚提到新想法，另一方已经开始准备。先分清这是随口讨论，还是两个人都同意开始做。",
        "假如一个人在说今天的难处，另一个人已经想好了三个办法。说话的人迟迟不选，也许只是还没讲完。",
        "如果一方听完就订了时间，另一方却还在等确认，再见面时就容易各自觉得对方变了卦。",
        "提出改期只需要一条消息，重新安排可能要协调好几个人。如果总由同一方收尾，时间久了更容易感到吃力。",
        "比如帮对方整理好房间，恰好打乱了对方熟悉的摆放顺序。想靠近时，先说出打算做的事，给对方一个选别的方式的机会。",
        "比如两个人都喜欢旅行，一个人想趁天黑前再看一处风景，另一个人却想在湖边待到日落。多走一站和多坐一会儿，都可能是各自期待的约会。",
      ][n],
      ...scenes[tag],
      basis: m
        ? "星盘对照 · " +
          line(m, 0, i) +
          " " +
          line(m, 1, j) +
          " " +
          readings[value] +
          " 角色仅供举例，星位不能判断真实动机。"
        : "这是一种常见情境，双方角色可以互换。缺少完整双人星位，未据此推断个人习惯。",
    };
  });
}
// This function is also embedded in the offline HTML export. Keep it self-contained.
function bind(root) {
  root.querySelectorAll(".duMatrix").forEach((grid) => {
    const out = grid.nextElementSibling;
    if (!out?.classList.contains("duRead")) return;
    function show(btn) {
      grid
        .querySelector('[aria-pressed="true"]')
        ?.setAttribute("aria-pressed", "false");
      btn.setAttribute("aria-pressed", "true");
      out.replaceChildren();
      JSON.parse(btn.dataset.read).forEach((s, i) => {
        if (!s) return;
        const el = document.createElement(i ? "p" : "b");
        el.textContent = s;
        out.append(el);
      });
      const row = btn.parentElement;
      const i = Array.from(grid.children).indexOf(row),
        j = Array.from(row.children).indexOf(btn);
      if (i !== j) {
        const swap = document.createElement("button");
        swap.type = "button";
        swap.textContent =
          "反过来看 · " +
          grid.children[j].firstElementChild.textContent +
          " × " +
          row.firstElementChild.textContent;
        swap.addEventListener("click", () => {
          show(grid.children[j].children[i]);
          out.querySelector("button")?.focus({ preventScroll: true });
        });
        out.append(swap);
      }
    }
    const first = grid.querySelector("[data-read]");
    if (first) show(first);
    grid.addEventListener("click", (e) => {
      const b = e.target.closest("[data-read]");
      if (b) show(b);
    });
  });
  root.querySelectorAll(".duCompare [data-jump]").forEach((b) =>
    b.addEventListener("click", () => {
      const panel = b.closest(".duCompare").nextElementSibling;
      const target =
        panel.querySelectorAll(".duChoices button")[Number(b.dataset.jump)];
      if (!target) return;
      target.click();
      target.focus({ preventScroll: true });
      panel.scrollIntoView({ block: "start" });
    }),
  );
  root.querySelectorAll(".duLens").forEach((panel) => {
    const buttons = panel.querySelectorAll(".duChoices button");
    buttons.forEach((b, i) =>
      b.addEventListener("click", () => {
        buttons.forEach((t) => t.setAttribute("aria-pressed", String(t === b)));
        panel
          .querySelectorAll(".duStory")
          .forEach((s, n) => (s.hidden = i !== n));
      }),
    );
  });
  root
    .querySelectorAll(".duIndex a")
    .forEach((a) =>
      a.addEventListener("click", () => (a.closest("details").open = false)),
    );
}
module.exports = {
  cardsFor,
  model,
  matrix,
  orbit,
  bind,
  lens,
  quick,
  general,
  toText,
};
