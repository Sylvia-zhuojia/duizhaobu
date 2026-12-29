const { chapters } = require("./astro-dialogue/scripts/synthesis.cjs");
const esc = (v) =>
  String(v ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const list = (arr, fn) => arr.map(fn).join("");
const num = (n) => String(n + 1).padStart(2, "0");
function evidence(e) {
  const ref = `<strong>${esc(e.ref)}</strong>`;
  return `<div class="cxSource"><b>${esc(e.name)}</b><p>${esc(e.text)}</p>${e.target ? `<button type="button" data-chart="${esc(e.name)}" data-jump="${esc(e.target)}" aria-label="回到${esc(e.name)}查看${esc(e.ref)}">${ref} ↗</button><div class="cxPrint">${ref}</div>` : `<div>${ref}</div>`}</div>`;
}
function comparison(a, chaptersHTML, advice) {
  const v = a.comparison,
    topics = chapters(a);
  const records = [...v.tensions, ...v.records];
  const hero = v.overview;
  const tabs = topics.map((t) => t.title).concat("建议");
  const anchor = (i) => "life-" + i;
  return `<div class="cx">
 <div class="cxIntro"><div><span>交叉验证　/　${esc(v.status)}</span><h2>${esc(v.intro)}</h2>${hero ? `<p>${esc(hero)}</p>` : ""}${v.customIntro ? "" : `<small>${esc(a.origin)}</small>`}<small>${esc(v.note)}</small></div>
 <div class="cxStates">${list(v.states, (t) => `<div class="${t.used ? "on" : ""}"><b>${esc(t.name)}</b><span>${esc(t.status)}</span></div>`)}</div></div>
 ${records.length ? `<aside class="cxRecords"><b>你这次写的经历和看法</b>${list(records, ([l, t]) => `<p><strong>${esc(l)}　</strong>${esc(t)}</p>`)}${v.records.length ? "<small>如果下文和你经历的事对不上，以你的经历为准。</small>" : ""}</aside>` : ""}
 <nav class="cxNav" aria-label="综合解读目录">${list(tabs, (t, i) => `<a href="#${anchor(i)}">${esc(t)}</a>`)}</nav>
 ${list(topics, ({ row: t, chapter: c, title }, i) => {
   const j = a.chapters.indexOf(c);
   const early = !!(c && !v.customIntro && j > 0);
   const [opening, rest] = c ? chaptersHTML[j] : ["", ""];
   return `<section class="cxChapter" id="${anchor(i)}"><div class="cxTitle"><b>${num(i)}</b><h2>${esc(title)}</h2>${t ? `<span>${esc(t.tag)}</span>` : ""}</div>
 ${early ? `<div id="chapter-${j}" class="cxMore">${opening}</div>` : ""}
 ${
   t
     ? `<article class="cxRead" id="${t.id}"><h3>${esc(t.label)}</h3><p>${esc(t.body)}</p>
 ${
   t.revised
     ? ""
     : `<div class="cxPair"><div><h4>${esc(t.contrast)}</h4><p>${esc(t.example)}</p></div><div><h4>${title === "健康" ? "身体不舒服时" : "也有例外"}</h4><p>${esc(t.limit)}</p></div></div>
 <div class="cxSources">${list(t.evidence, evidence)}</div>`
 }</article>`
     : ""
 }
 ${t?.more.length ? `<div class="cxFollow">${list(t.more, (m, k) => `<article class="folioItem" id="${t.id}-more-${k}"><h3>${esc(m.label)}</h3><p>${esc(m.body)}</p><small class="folioSource">${esc(m.source)}</small></article>`)}</div>` : ""}
 ${c ? `<div ${early ? "" : `id="chapter-${j}"`} class="cxMore">${early ? "" : opening}${rest}</div>` : ""}
 </section>`;
 })}
 <section class="cxChapter" id="${anchor(topics.length)}"><div class="cxTitle"><b>${num(topics.length)}</b><h2>建议</h2><span>从最有用的一项开始</span></div>
 <div class="cxSteps">${list(
   topics.filter((t) => t.row?.action && !t.row.revised),
   ({ row: t, title }) =>
     `<article><b>${esc(title)}</b><p>${esc(t.action)}</p></article>`,
 )}</div>${advice}</section></div>`;
}
module.exports = { comparison };
