// Decorative moon and orbits. When supplied, the seven dots show the
// longitudes counterclockwise from Aries at the right, not a house wheel.
const uri = (svg) =>
  "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
const each = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
function dial(deg) {
  const valid =
    Array.isArray(deg) &&
    deg.length === 7 &&
    deg.every((v) => Number.isFinite(v) && v >= 0 && v <= 360);
  const star = (x, y, r, color = "#ad5065") =>
    `<path transform="translate(${x} ${y}) scale(${r / 10})" fill="${color}" d="M0-13Q1-1 10 0Q1 1 0 13Q-1 1-10 0Q-1-1 0-13Z"/>`;
  const orb = (n, r) => {
    const a = (n * Math.PI) / 180;
    return [Math.cos(a) * r, -Math.sin(a) * r].map((v) => v.toFixed(2));
  };
  const ring = (r, opacity = 0.6) =>
    `<circle r="${r}" stroke="#b96878" stroke-width=".75" opacity="${opacity}" fill="none"/>`;
  const anchors = valid
    ? deg
        .map((n, i) => {
          const [x, y] = orb(n, 75 + i * 8),
            [u, v] = orb(n, 132);
          return `<path d="M${x} ${y}L${u} ${v}" stroke="#b55e76" stroke-width=".7" opacity=".6"/><circle cx="${x}" cy="${y}" r="6" fill="#f6c77b" opacity=".24"/><circle cx="${x}" cy="${y}" r="3.35" stroke="#fffcef" fill="${i === 0 ? "#f5b44f" : i === 1 ? "#fff" : "#c45577"}"/>`;
        })
        .join("")
    : "";
  return uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 360">
 <defs>
 <linearGradient id="blush" x1="0" y1=".1" x2=".9" y2="1"><stop stop-color="#ffe6ea"/><stop offset=".46" stop-color="#f5b9cb"/><stop offset=".76" stop-color="#f4aeb1"/><stop offset="1" stop-color="#ffd9b5"/></linearGradient>
 <linearGradient id="moon" x1="0" x2=".35" y2="1"><stop stop-color="#ffffee"/><stop offset=".55" stop-color="#ffeaba"/><stop offset="1" stop-color="#f4b16f"/></linearGradient>
 <radialGradient id="glow"><stop stop-color="#ffe3b3" stop-opacity=".7"/><stop offset="1" stop-color="#fff8bf" stop-opacity="0"/></radialGradient>
 <radialGradient id="halo"><stop stop-color="#e598aa" stop-opacity=".36"/><stop offset="1" stop-color="#df7d92" stop-opacity="0"/></radialGradient>
 <clipPath id="clip"><circle r="148"/></clipPath>
 </defs>
 <g transform="translate(250 180)">
 <ellipse cy="17" rx="219" ry="166" fill="url(#halo)"/>
 <g fill="none" stroke="#bd6982" stroke-width=".8"><circle r="162" opacity=".52"/><ellipse rx="240" ry="68" transform="rotate(-21)" opacity=".66"/><ellipse rx="223" ry="92" transform="rotate(27)" opacity=".55"/></g>
 <circle r="149" fill="url(#blush)" stroke="#fff8e7" stroke-width="3"/>
 <g clip-path="url(#clip)">
 <circle r="104" fill="url(#glow)" opacity=".46"/>
 ${each(245, (i) => `<circle cx="${((i * i * 127) % 301) - 150}" cy="${((i * 37) % 293) - 146}" r="${i % 13 === 0 ? 1.35 : 0.3 + (i % 4) * 0.14}" fill="#fffcee" opacity="${0.3 + (i % 7) * 0.095}"/>`)}
 ${each(7, (i) => ring(75 + i * 8, 0.22))}
 ${ring(132)}${ring(145)}
 ${each(120, (i) => `<path d="M0-144V-${i % 10 === 0 ? 132 : i % 5 === 0 ? 136 : 140}" stroke="#ae586e" opacity=".8" stroke-width="${i % 10 ? 0.65 : 1.7}" transform="rotate(${3 * i})"/>`)}
 ${each(12, (i) => {
   const [x, y] = orb(i * 30, 137);
   return i % 3 === 0 ? star(x, y, 4.5) : "";
 })}
 ${anchors}
 <g transform="rotate(-24)"><path d="M-5-52A52 52 0 1 0 50 15A45 45 0 0 1-5-52Z" fill="url(#moon)"/></g>
 ${star(18, -19, 18)}${star(40, -40, 5)}${star(4, 2, 4)}
 <path d="M-238 0a238 68 0 0 0 476 0" transform="rotate(-21)" fill="none" stroke="#fff1ce" stroke-width="1.15" opacity=".75"/>
 </g>
 ${star(-182, -53, 11, "#b35675")}${star(-197, -37, 5, "#ce8292")}${star(181, 47, 13, "#bf607c")}${star(198, 31, 5, "#fdf1eb")}
 <circle cx="-206" cy="107" r="6" fill="#bb607f"/><circle cx="162" cy="-1" r="4" fill="#cc6885"/><circle cx="-113" cy="-116" r="4.8" fill="#fff4cf" stroke="#be6685"/>
 </g></svg>`);
}
module.exports = { dial };
