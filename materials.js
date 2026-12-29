// Export only the selected analysis. Do not attach the generated report or library metadata.
const { normalize, extra } = require("./astro-dialogue/scripts/reading.cjs");
const { prompts } = require("./insights");
const str = (s) => (typeof s === "string" ? s.trim() : "");
function materials(d, o) {
  if ((d.people.length > 1 && !d.joint_consent) || (d.other && !d.consent))
    throw Error("请先确认同意");
  const pick = (x, fields) =>
    Object.fromEntries(
      fields.filter((k) => str(x[k])).map((k) => [k, str(x[k])]),
    );
  return {
    ...(o.claims?.some((c) => c.vote)
      ? {
          读后反馈: o.claims
            .filter((c) => c.vote)
            .map((c) => ({
              章节: c.section,
              原推测: c.label,
              反馈: c.vote,
              补充: c.note,
            })),
        }
      : {}),
    demo: d.demo === true,
    other: d.other === true,
    ...(d.people.length === 2 ? { joint_consent: true } : {}),
    ...(d.mode === "ask" && [0, 1].includes(d.branch)
      ? { branch: d.branch }
      : {}),
    ...pick(d, ["mode", "scene", "question", "context", "action", "date"]),
    ...(d.people.length === 2 ? pick(d, ["relation", "ab", "ba"]) : {}),
    人物: d.people.map((p, i) => {
      const s = p.sky || {},
        h = i ? p.bio?.habits : (d.habits ?? p.bio?.habits),
        g = normalize(i ? p.bio?.depth : (d.depth ?? p.bio?.depth));
      const sky = pick(s, [
        "time",
        "day",
        "lunar",
        "leap",
        "clock",
        "solarTime",
      ]);
      for (const k of ["asc", "mc"]) if (Number.isFinite(s[k])) sky[k] = s[k];
      if (require("./astro-dialogue/scripts/compare.cjs").hasSky(s))
        sky.deg = s.deg;
      if (
        sky.deg &&
        Array.isArray(s.outer) &&
        s.outer.length === 3 &&
        s.outer.every((n) => Number.isFinite(n) && n >= 0 && n < 360)
      )
        sky.outer = s.outer.slice();
      for (const k of ["pillars", "palaces"])
        if (Array.isArray(s[k]) && s[k].every((v) => typeof v === "string"))
          sky[k] = s[k];
      return {
        代号: i ? "B" : "A",
        排盘: sky,
        选择: [
          ...prompts.map(([q, a], j) => [
            q,
            [0, 1, 2].includes(h?.[j]) ? a[h[j]] : null,
          ]),
          ...extra.map(([q, a], j) => [q, a[g[j]]]),
        ].filter((r) => r[1]),
        五栏: o.reports[i].lines.map((l) =>
          l.guessed
            ? { name: l.name, 状态: "自估，排除" }
            : { name: l.name, ...pick(l, ["basis", "why", "status"]) },
        ),
        经历: pick(p, ["yes", "no", "alt", "outcome", "stop"]),
      };
    }),
  };
}
module.exports = materials;
