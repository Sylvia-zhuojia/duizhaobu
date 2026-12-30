const { signs } = require("./astro-dialogue/scripts/compare.cjs");
const { names, element } = require("./astro-dialogue/scripts/atlas.cjs");
const esc = (v) =>
  String(v ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const join = (arr, fn) => arr.map(fn).join("");
function wheel({ points, arcs, asc, houses }) {
  if (houses.length !== 12) return "";
  const r = (deg, radius) => {
    let a = ((deg - asc + 180) * Math.PI) / 180;
    return [210 + radius * Math.cos(a), 210 - radius * Math.sin(a)];
  };
  const xy = (a, l) => r(a, l).join(" ");
  const line = (a, b, stroke, w = 0.9) =>
    `<path d="M${a}L${b}" stroke="${stroke}" stroke-width="${w}"/>`;
  const label = ([x, y], s, c, size) =>
    `<text x="${x}" y="${y}" font-size="${size}" fill="${c}" text-anchor="middle" dy=".35em">${esc(s)}</text>`;
  const pos = (i) => points.find((p) => p.i === i).n;
  const taken = [];
  const marks = join(
    points.filter((p) => Number.isFinite(p.n)),
    ({ i, n, value }) => {
      let [x, y] = r(n, 139);
      let step = 0;
      while (
        taken.some(([u, v]) => Math.abs(x - u) < 36 && Math.abs(y - v) < 20) &&
        step < 28
      ) {
        step++;
        [x, y] = r(
          n + Math.ceil(step / 2) * 5 * (step % 2 ? 1 : -1),
          step > 12 ? 119 : 139,
        );
      }
      taken.push([x, y]);
      const ink = i < 2 ? "#b13c5c" : i >= 10 ? "#966220" : "#5a487c";
      return `<a href="#atlas-west-p${i}" aria-label="${names[i]} ${value}"><title>${names[i]} · ${value}</title>${line(xy(n, 103), [x, y].join(" "), ink, 0.9)}<circle cx="${r(n, 103)[0]}" cy="${r(n, 103)[1]}" r="3.6" fill="${ink}"/><rect x="${x - 17}" y="${y - 10}" width="34" height="20" rx="7" fill="${i < 2 ? "#fce4ea" : i >= 10 ? "#ffedcf" : "#f0eafa"}" stroke="#fff"/>${label([x, y], ["太阳", "月亮", "水星", "金星", "火星", "木星", "土星", "天王", "海王", "冥王", "上升", "天顶"][i], ink, 12)}</a>`;
    },
  );
  return `<svg class="atlasWheel" viewBox="0 0 420 420" role="group" aria-label="本命星盘，选择星体或宫位可读解读"><circle cx="210" cy="210" r="203" fill="white" stroke="#e9dce2"/><circle cx="210" cy="210" r="183" stroke="#f7e9ef" stroke-width="28" fill="none"/>
 ${join(houses, ({ s, h }) => `<a href="#atlas-west-h${h}"><path d="M${xy(s * 30, 182)} A182 182 0 0 0 ${xy((s + 1) * 30, 182)}" stroke="transparent" stroke-width="26" fill="none" class="houseBand"/>${line(xy(s * 30, 82), xy(s * 30, 197), "#e9dce2")}${label(r(s * 30 + 15, 183), signs[s], ["#af4c52", "#866026", "#457573", "#5269a1"][s % 4], 13)}${label(r(s * 30 + 15, 93), h, "#74667b", 12)}</a>`)}
 ${join(
   Array.from({ length: 120 }, (_, i) => i * 3),
   (a) => line(xy(a, 160), xy(a, a % 30 ? 164 : 169), "#cba5b3"),
 )}
 <circle cx="210" cy="210" r="81" fill="#fffafb" stroke="#eadfe6"/>
 ${join(arcs, ({ i, j, target }) => `<g data-points="${i} ${j}">${line(xy(pos(i), 81), xy(pos(j), 81), target === 90 || target === 180 ? "#cf687a" : "#6f9eac", 1.35)}</g>`)}
 ${join(
   points.filter((t) => Number.isFinite(t.n)),
   ({ n }) => line(xy(n, 81), xy(n, 103), "#a498ae", 0.8),
 )}
 ${marks}</svg>`;
}
const ink = {
  木: "#287867",
  火: "#b34940",
  土: "#98651d",
  金: "#8b5e2f",
  水: "#49699c",
};
function chart(sec) {
  const { key, chart: c } = sec;
  if (sec.daily)
    return `<div class="dailyGrid"><strong>${esc(sec.daily.heading)}</strong>${join(sec.daily.rows, ([id, title, value, desc]) => `<a href="#atlas-${esc(key)}-${esc(id)}"><span>${esc(title)}</span><b>${esc(value)}</b><small>${esc(desc)}</small></a>`)}<small>${esc(sec.daily.note)}</small></div>`;
  if (key === "west") return wheel(c);
  if (key === "bazi")
    return `<div class="pillarPlan">${join(c.pillars, ({ name, a, b, role, hidden }, i) => `<a href="#atlas-bazi-b${i}"><small>${name}</small><strong>${role}</strong>${join([a, b], (v) => `<b style="color:${ink[element(v)]}">${v}<i>${element(v)}</i></b>`)}<span>${hidden.map((t) => t[0]).join(" ")}</span></a>`)}<div class="atlasCount">${join(c.count, ([el, n]) => `<b style="color:${ink[el]}">${el} ${n}</b>`)}</div><small>下排为藏干 · 五行只计四干四支</small></div>`;
  if (!c.ps.length) return "";
  const order = "巳午未申辰酉卯戌寅丑子亥";
  return `<div class="ziPlan">${c.ps.length === 12 ? "<strong>紫微斗数<small>本命十二宫</small></strong>" : ""}${join(
    [...c.ps].sort(
      (a, b) => order.indexOf(a.sign[1]) - order.indexOf(b.sign[1]),
    ),
    (p) =>
      `<a href="#atlas-zi-z${p.name}" class="${p.body || p.name === "命宫" ? "ziHot" : ""}"><b>${p.name}${p.body ? " · 身" : ""}</b><span>${esc(p.stars.join(" ") || "空宫")}</span><small>${esc(p.sign)}</small></a>`,
  )}</div>`;
}

function entry(key, z) {
  return `<article class="atlasEntry" id="atlas-${key}-${esc(z.id)}"><div><b>${esc(z.tag)}</b><small>${esc(z.source)}</small></div><div><h3>${esc(z.label)}</h3><p>${esc(z.body)}</p></div></article>`;
}
function section(sec) {
  const { key, title, caption, summary, entries, chart: c } = sec;
  const groups = [...new Set(entries.map((z) => z.group))];
  const map = chart(sec);
  const deep = sec.deep || [];
  const deeper = deep.length
    ? `<div class="atlasGroup atlasDeep" id="deep-${key}"><h2>组合深读</h2>${join(deep, (z, i) => `<article class="cxRead" id="atlas-${key}-${z.id}"><h3>${esc(z.label)}</h3>${z.revised ? "" : `<p>${esc(z.example)}</p>`}<div class="cxPair"><div><h4>${z.revised ? "你的修订" : "从盘上怎么看"}</h4><p>${esc(z.body)}</p></div>${z.revised ? "" : `<div><h4>也有例外</h4><p>${esc(z.limit)}</p></div>`}</div><small>${String(i + 1).padStart(2, "0")}　/　${esc(z.source)}</small></article>`)}</div>`
    : "";
  const shortcuts =
    key === "west" && !sec.daily
      ? `<div class="atlasPoints">${join(c.points, ({ i, value }) => `<a href="#atlas-west-p${i}"><b>${names[i]}</b><span>${esc(value)}</span></a>`)}</div>`
      : "";
  return `<div class="atlas ${key}" id="atlas-${key}-core"><div class="atlasIntro ${map ? "" : "noMap"}"><div><b>${title}　/　${esc(summary.tag)}</b><small>${esc(caption)}</small><h2>${esc(summary.label)}</h2><p>${esc(summary.body)}</p><nav>${join(groups, (g) => `<a href="#atlas-${key}-${entries.find((z) => z.group === g).id}">${esc(g)}　${entries.filter((z) => z.group === g).length} ↘</a>`)}${deep.length ? `<a href="#deep-${key}">组合深读　${deep.length} ↘</a>` : ""}</nav></div>${map ? `<figure>${map}${key === "west" && !sec.daily ? "<figcaption>外圈为星座，内圈数字为宫位 · 青线为六合与拱，粉线为刑与冲</figcaption>" : ""}</figure>` : ""}</div>${sec.scope ? `<small class="scopeNote">${esc(sec.scope)}</small>` : ""}${shortcuts}
 ${join(
   groups,
   (g) =>
     `<div class="atlasGroup"><h2>${g}</h2>${join(
       entries.filter((z) => z.group === g),
       (z) => entry(key, z),
     )}</div>`,
 )}
 ${deeper}<small class="atlasNote">${esc(sec.note)}</small></div>`;
}
function birth(atlas) {
  if (!atlas?.sections.length && !atlas?.birth.length) return "";
  return `<div class="atlas birth"><h2>出生时刻与排盘依据</h2>${join(atlas.birth, (z) => entry("birth", z))}<div class="atlasJump">${join(atlas.sections, (s) => `<button type="button" data-chart="${s.title}"><strong>${s.title}　↗</strong><span>${esc(s.caption)}</span><b>${esc(s.summary.label)}</b></button>`)}</div></div>`;
}
module.exports = { section, birth };
