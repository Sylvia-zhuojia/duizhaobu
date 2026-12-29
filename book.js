// The workbench and the offline printable edition share the same reading.
const esc = (v) =>
  String(v ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const source = (v) => (v ? `<small class="folioSource">${esc(v)}</small>` : "");
const para = (v) => (v ? `<p>${esc(v)}</p>` : "");
const item = (z) =>
  `<article class="folioItem"><h3>${esc(z.label)}</h3>${para(z.body)}${source(z.source)}</article>`;
function panel(s) {
  return `<article class="folioData"><h3>${esc(s.title)}</h3>${para(s.lead)}${s.rows.length ? s.rows.map(([k, v, n]) => `<div class="folioRow"><strong>${esc(k)}</strong><b>${esc(v)}</b><span>${esc(n)}</span></div>`).join("") : '<div class="folioRow">未提供可用数据</div>'}${source(s.note)}</article>`;
}
const { icon } = require("./art");
function lead(label, title, body, origin, first) {
  return `<div class="folioLead ${first ? "folioCover" : ""}"><small>${icon("spark", 17)} ${esc(label)}</small><h2>${first && title?.length > 18 ? esc(title).replace(/^(.{5,15}，)(.{5,})$/, "$1<span>$2</span>") : esc(title)}</h2>${para(body)}${
    origin?.startsWith("回答 · ")
      ? `<div class="folioEvidence">${origin
          .slice("回答 · ".length)
          .split("，")
          .map((s) => `<span>${esc(s.split(" · ").at(-1))}</span>`)
          .join("")}</div>`
      : source(origin)
  }</div>`;
}
function spread(heading, rows, aside, id) {
  const list = rows
    .map(
      (z, i) =>
        `<div class="folioAnchor" id="read-${id}-${i}">${item(z)}</div>`,
    )
    .join("");
  const toc =
    rows.length > 2
      ? `<div class="folioIndex"><strong>${icon("book", 17)} 本节目录</strong>${rows.map((z, i) => `<a href="#read-${id}-${i}"><span>${String(i + 1).padStart(2, "0")}</span>${esc(z.label)}</a>`).join("")}</div>`
      : "";
  return `<div class="folioSpread ${toc ? "" : "narrow"}"><div class="folioBody">${rows.length ? `<h2>${esc(heading)}</h2>` : ""}${list}${aside ? `<aside><b>${icon("compass", 18)} 可以试试</b>${para(aside)}</aside>` : ""}</div>${toc}</div>`;
}
const headings = {
  个人: "再看几个容易被忽略的细节",
  恋爱: "亲密关系里的日常选择",
  职场: "工作环境与成长",
  家庭: "和家人说清自己的需要",
  未来: "不同选择的机会与代价",
};
function parts(o, extra = []) {
  const a = o.reading;
  const written = a.chapters.map((c, i) => {
    const rows = i ? c.body.slice(1) : [...a.notes, ...c.body];
    const first = c.body[0];
    const top = i
      ? first
        ? lead(
            c.title +
              (a.comparison.customIntro ? " · 深入解读" : " · 先看重点"),
            first.label,
            first.body,
            first.source,
            false,
          )
        : ""
      : !a.comparison.customIntro
        ? ""
        : lead(
            a.dateOnly
              ? "进一步解读"
              : a.cold
                ? "从出生盘看"
                : "从本次填写的资料看",
            a.title,
            a.lead,
            a.origin,
            true,
          );
    return [top, spread(c.heading || headings[c.scene], rows, "", i)];
  });
  const advice = spread(
    "具体说法与小练习",
    a.advice,
    "建议按实际情况取舍。优先尝试成本低、随时能停的一项。",
    "actions",
  );
  const blocks = [];
  const atlasView = require("./atlas-view");
  for (const sec of a.atlas?.sections || [])
    blocks.push([sec.title, atlasView.section(sec)]);
  blocks.push([
    "生辰与排盘",
    atlasView.birth(a.atlas) + spreadData(a.sources.concat(extra)),
  ]);
  blocks.push([
    "交叉验证",
    require("./comparison-view").comparison(a, written, advice),
  ]);
  return blocks;
}
function spreadData(panels) {
  const nav = `<div class="folioIndex"><strong>${icon("moon", 17)} 资料目录</strong>${panels.map((s, i) => `<a href="#source-${i}"><span>0${i + 1}</span>${esc(s.title)}</a>`).join("")}</div>`;
  return `<div class="folioSpread"><div>${panels.map((s, i) => `<div class="folioAnchor" id="source-${i}">${panel(s)}</div>`).join("")}</div>${nav}</div>`;
}
function render(o, name, blocks, app = false) {
  const art = o.reading.dateOnly
    ? null
    : require("./sky-art").dial(o.reading.angles);
  const links = require("./astro-dialogue/scripts/synthesis.cjs")
    .chapters(o.reading)
    .map((t) => t.title)
    .concat("建议");
  const labels = [...blocks.map(([k]) => k), "全部"];
  return `<div class="folio ${o.reading.dateOnly ? "dateOnly" : ""} ${art ? "withArt" : ""}"><div class="folioTop"><div><h1>${esc(name || "我的报告")}</h1><small>${app ? "个人解读" : "兔不乖·知间 · 个人解读"}</small></div><div class="folioMeta"><div>${o.reading.known.map((k) => `<span>${esc(k)}</span>`).join("")}</div><small>盘面解读仅供核对，文中场景为举例。</small></div></div>
${o.reading.mismatch.length ? `<aside>资料有冲突，请核对${esc(o.reading.mismatch.join("、"))}。</aside>` : ""}
<div id="folioTabs">${app ? "" : labels.map((n, i) => `<button data-part="${i}">${n}</button>`).join("")}</div>
<nav class="cxQuick" aria-label="按生活主题读交叉验证"><button type="button" data-chart="交叉验证">${icon("spark", 16)} 交叉验证</button>${links.map((title, i) => `<button type="button" data-chart="交叉验证" data-jump="life-${i}">${esc(title)}</button>`).join("")}</nav>
${blocks.map(([label, html], i) => `<section class="folioPart" ${app && i ? "hidden" : ""}><div class="folioNumber">${String(i + 1).padStart(2, "0")}　/　${label}</div>${art ? html.replace('<div class="folioLead folioCover">', `<div class="folioLead folioCover"><img class="folioArt" src="${esc(art)}" alt="${o.reading.angles ? "七曜黄经示意图，右侧为白羊座零度，逆时针增加。中心月牙只作装饰。" : ""}">`) : html}</section>`).join("")}</div>`;
}
function trackChapters(root) {
  const nav = root.querySelector(".cxNav");
  if (!nav) return;
  const links = Array.from(nav.children);
  const chapters = Array.from(root.querySelectorAll(".cxChapter"));
  let active = -1;
  function update() {
    if (!nav.isConnected) {
      window.removeEventListener("scroll", update);
      return;
    }
    if (!nav.offsetWidth) return;
    const edge = nav.getBoundingClientRect().bottom + 48;
    let current = 0;
    for (const [i, c] of chapters.entries())
      if (c.getBoundingClientRect().top < edge) current = i;
    if (
      innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 2
    )
      current = links.length - 1;
    if (current !== active) {
      links[active]?.removeAttribute("aria-current");
      links[current].setAttribute("aria-current", "location");
      active = current;
    }
  }
  window.addEventListener("scroll", update, { passive: true });
  update();
  return update;
}
function standalone(o, name, css, extra = []) {
  return `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(name)} · 兔不乖·知间</title><style>body{margin:0;background:#fdfbfd}*{box-sizing:border-box}${css}</style><body>${render(o, name, parts(o, extra), false)}<script>
const track=(${trackChapters.toString()})(document);
const parts=document.querySelectorAll('.folioPart'),tabs=document.querySelectorAll('[data-part]');
function show(i){document.querySelector(".folio").classList.toggle("showAll",i===parts.length);parts.forEach((part,n)=>part.hidden=i!==n&&i!==parts.length);tabs.forEach((b,n)=>b.setAttribute('aria-pressed',String(i===n)));}
tabs.forEach((b,n)=>b.onclick=()=>{show(n);window.scrollTo(0,0);track?.()});show(parts.length)
document.querySelectorAll("[data-chart]").forEach(b=>b.onclick=()=>{Array.from(tabs).find(t=>t.textContent===b.dataset.chart)?.click();if(b.dataset.jump)document.getElementById(b.dataset.jump)?.scrollIntoView()})

</script></body></html>`;
}
function addNotes(o, pack) {
  const { markdown } = require("./astro-dialogue/scripts/reading.cjs");
  const a = o.reading;
  const before = markdown(a);
  // A curated date-only edition carries its own explanations and range tables.
  // Only the private build or an approved account collection supplies these notes.
  if (pack.dateReading) {
    if (
      pack.record.people[0].sky ||
      (pack.record.other && pack.record.consent !== true)
    )
      throw Error("请核对全天版的资料与许可");
    o.reading = structuredClone(pack.dateReading);
    o.markdown = o.markdown.replace(before, () => markdown(o.reading));
    return o;
  }
  const { appendix = [], notes = {} } = pack;
  a.sources.push(...appendix);
  for (const sec of a.atlas?.sections || []) {
    const edits = pack.interpretations?.[sec.key] || {};
    for (const z of [sec.summary, ...sec.entries]) {
      const pair = edits[z.id];
      if (pair) [z.label, z.body] = pair;
    }
  }
  if (a.atlas && pack.birthNotes)
    a.atlas.birth.push(...pack.birthNotes.map((z) => ({ ...z })));
  for (const c of a.chapters) {
    const added = notes[c.scene] || [];
    c.body.splice(1, 0, ...added.map((z) => ({ ...z })));
  }
  require("./astro-dialogue/scripts/synthesis.cjs").enrich(
    a,
    o.reports[0],
    pack.study,
  );
  o.markdown = o.markdown.replace(before, () => markdown(a));
  return o;
}
module.exports = { trackChapters, parts, render, standalone, addNotes };
