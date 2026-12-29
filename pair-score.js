const {
  topics,
  known,
  normalize,
  intro,
  formula,
  limit,
  count,
  assess,
  markdown,
} = require("./astro-dialogue/scripts/pair-score.cjs");
const roles = {
  领导: ["下属", "领导"],
  下属: ["领导", "下属"],
  父母: ["子女", "家长"],
  子女: ["家长", "子女"],
};
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const role = (relation, k) => roles[relation]?.[k];
function label(d, k) {
  const name = d.people?.[k]?.bio?.name;
  const title = role(d.relation, k);
  return [
    k === 0 ? "A" : "B",
    typeof name === "string" ? name.trim() : "",
    title,
  ]
    .filter(Boolean)
    .join(" · ");
}
function status(s) {
  const n = s.group.n;
  const individual = s.personal
    .map((m, k) =>
      m.score !== null ? (k ? "B" : "A") + " 视角 " + m.score + " 分" : "",
    )
    .filter(Boolean);
  if (s.group.score !== null)
    return "双人 " + s.group.score + " 分 · 共同记录 " + n + "/5 项";
  if (individual.length)
    return individual.join("　") + " · 共同 " + n + "/5 项";
  return s.personal.some((x) => x.n)
    ? "A 已填 " + s.personal[0].n + "/5　B 已填 " + s.personal[1].n + "/5"
    : "用近期互动对照两人的观察";
}
function report(s) {
  return [s.group, ...s.personal]
    .map(({ n, score }, i) => {
      const title = ["双人分", "A 视角", "B 视角"][i];
      return `<div class="psTone${i}"><span>${title}</span><strong>${score === null ? "—" : score}</strong><div class="psTrack"><i style="width:${score ?? 0}%"></i></div><span>${i === 0 ? "共同" : "已填"} ${n}/5 项</span></div>`;
    })
    .join("");
}
// A single axis is shared by both people. Empty observations leave no mark.
function comparison(s, relation) {
  if (!s.next) return "";
  const rows = s.values.map(([a, b], i) => {
    const title = topics[relation][i][0];
    const both = known(a) && known(b);
    const gap = both ? Math.abs(a - b) : null;
    const note = both
      ? gap
        ? "差 " + gap + " 次"
        : "相同"
      : known(a)
        ? "仅 A"
        : known(b)
          ? "仅 B"
          : "未知";
    const line = gap
      ? `<i style="left:${Math.min(a, b) * 50}%;width:${gap * 50}%"></i>`
      : "";
    const dot = (x, k, text) =>
      known(x)
        ? `<b class="psTone${k}" style="left:${x * 50}%">${text}</b>`
        : "";
    const dots = gap === 0 ? dot(a, 0, "AB") : dot(a, 1, "A") + dot(b, 2, "B");
    return `<div class="psAxis" role="img" aria-label="${title}，A ${count(a)}，B ${count(b)}"><span>${title}</span><div>${line}${dots}</div><span>${note}</span></div>`;
  });
  return (
    '<div class="psScale" aria-hidden="true"><b>做到次数</b><div><span>0 次</span><span>1 次</span><span>2 次</span></div><span>对照</span></div>' +
    rows.join("")
  );
}
function result(s) {
  const [title, body] = s.next || [
    "从一件具体的小事开始",
    "没发生过的情况可以留空。分数只用于回看近期相处，不能推断对方的真实想法。",
  ];
  return `<b>${esc(title)}</b><div>${esc(body)}</div>`;
}
const options = [0, 1, 2, null];
function choice(item, v, i, k) {
  return `<div class="psTone${k + 1} psPick" role="group" aria-label="${item} · ${k ? "B" : "A"} 的记录"><b>${k ? "B" : "A"}</b>${options.map((opt, j) => `<button type="button" data-ps="${i}-${k}-${j}" aria-pressed="${v === opt}">${count(opt)}</button>`).join("")}</div>`;
}
function render(d) {
  if (!Object.hasOwn(topics, d?.relation) || d.joint_consent === false)
    return "";
  const s = assess(d, normalize(d.pairScore, d.relation));
  const items = topics[d.relation];
  return `<details class="psCard"><summary>
 <svg aria-hidden="true" viewBox="0 0 36 36" fill="none"><circle cx="18" cy="18" r="17" fill="#fff"/><path d="M18 4a14 14 0 0 1 14 14" stroke="#865fcc" stroke-width="3" stroke-linecap="round"/><path d="M32 22A14 14 0 1 1 13 5" stroke="#ce537a" stroke-width="3" stroke-linecap="round"/><path d="M12 21v-4m6 4V11m6 10v-7" stroke="#8c4360" stroke-width="2.4" stroke-linecap="round"/></svg>
 <span class="psTitle"><b>相处评分</b><span class="psStatus">${status(s)}</span></span>
 <span class="psToggle"><span>${s.next ? "查看" : "开始"}</span><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="m3 6 5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
 </summary><div class="psBody">
 <div class="psInfo">${intro}</div>
 <div class="psPeople">${[0, 1].map((k) => `<b class="psTone${k + 1}">${esc(label(d, k))}</b>`).join("")}</div>
 ${items.map(([title, prompt], i) => `<div class="psItem"><div class="psText"><b>${title}</b><span>${prompt}</span></div>${s.values[i].map((v, k) => choice(title, v, i, k)).join("")}</div>`).join("")}
 <div class="psBottom" aria-live="polite" aria-atomic="true">
 <div class="psReport">${report(s)}</div>
 <div class="psComparison">${comparison(s, d.relation)}</div>
 <div class="psResult">${result(s)}</div>
 </div>
 <div class="psRule">${formula}<br>${limit}</div>
 </div></details>`;
}
function bind(root, d, onChange) {
  const node = root.matches?.(".psCard") ? root : root.querySelector(".psCard");
  if (!node || d.joint_consent === false || !Object.hasOwn(topics, d.relation))
    return;
  let data = normalize(d.pairScore, d.relation);
  node.onclick = (e) => {
    const b = e.target.closest("button[data-ps]");
    if (!b || !node.contains(b) || b.getAttribute("aria-pressed") === "true")
      return;
    const [i, k, j] = b.dataset.ps.split("-").map(Number);
    const values = assess(d, data).values.map((row) => row.slice());
    values[i][k] = options[j];
    data = normalize({ v: 1, relation: d.relation, values }, d.relation);
    const s = assess(d, data);
    for (const button of b.parentElement.querySelectorAll("button"))
      button.setAttribute("aria-pressed", String(button === b));
    node.querySelector(".psStatus").textContent = status(s);
    node.querySelector(".psToggle span").textContent = s.next ? "查看" : "开始";
    node.querySelector(".psReport").innerHTML = report(s);
    node.querySelector(".psComparison").innerHTML = comparison(s, d.relation);
    node.querySelector(".psResult").innerHTML = result(s);
    onChange(data);
  };
}
module.exports = { render, bind, markdown, normalize };
