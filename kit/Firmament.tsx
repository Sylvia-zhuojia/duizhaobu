// Decorative landscape only. Charts in reports use the astronomical data.
import { memo } from "react";
const series = (count: number, fn: (i: number) => React.ReactNode) =>
  Array.from({ length: count }, (_, i) => <g key={i}>{fn(i)}</g>);
function ray(x: number, y: number, r: number, fill: string) {
  return (
    <path
      fill={fill}
      transform={`translate(${x} ${y}) scale(${r / 10})`}
      d="M0-14Q1-1 10 0Q1 1 0 14Q-1 1-10 0Q-1-1 0-14"
    />
  );
}
const blue = "#485c99",
  ochre = "#bc8546";
function ridge(level: number, seed: number) {
  const h = (x: number, i: number) =>
    Math.sin(x * 0.014 * i + seed * i) +
    0.55 * Math.cos(x * 0.023 * i - seed * i);
  const line = [];
  for (let i = 0; i <= 920; i++) {
    const x = i * 1.5;
    const env = Math.min(1, Math.abs(x - 947) / 340);
    const y =
      level +
      6 * h(x, 1) -
      env *
        (46 +
          14 * h(x, 2) +
          7 * h(x, 4) +
          3 * h(x, 10) +
          2 * h(x, 30) +
          h(x, 67));
    line.push(x + "," + y.toFixed(1));
  }
  return line.join(" ");
}
export const Firmament = memo(function Firmament() {
  let seed = 353;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return (
    <svg
      viewBox="0 0 1380 364"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className="firmament"
    >
      <defs>
        <linearGradient id="zjDawn" x2="0" y2="1">
          <stop stopColor="#bccbef" />
          <stop offset=".44" stopColor="#eee6f1" />
          <stop offset=".74" stopColor="#ffe6cb" />
          <stop offset="1" stopColor="#f9c299" />
        </linearGradient>
        <linearGradient id="zjFlight" x2="1" y2="0">
          <stop stopColor="#fff4c9" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="zjGlow">
          <stop stopColor="#fff9db" />
          <stop offset="1" stopColor="#ffecc8" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="zjLake" x2="0" y2="1">
          <stop stopColor="#ffdfbe" />
          <stop offset=".36" stopColor="#efced0" />
          <stop offset="1" stopColor="#9caed5" />
        </linearGradient>
        <linearGradient id="zjMist">
          <stop stopColor="#f2f4fc" />
          <stop offset=".25" stopColor="#f4f5fc" stopOpacity=".95" />
          <stop offset=".45" stopColor="#f4f5fc" stopOpacity=".65" />
          <stop offset=".62" stopColor="#f4f5fc" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="zjMoon" x2="0.55" y2="1">
          <stop stopColor="#394d89" />
          <stop offset=".53" stopColor="#637ac0" />
          <stop offset="1" stopColor="#a6a8d7" />
        </linearGradient>
        <linearGradient id="zjSun" x2="0" y2="1">
          <stop stopColor="#fffde9" />
          <stop offset=".67" stopColor="#ffedba" />
          <stop offset="1" stopColor="#ffb978" />
        </linearGradient>

        <clipPath id="zjCrescent">
          <path d="M-6-71A71 71 0 1 0 71 1A64 64 0 0 1-6-71" />
        </clipPath>
        <filter id="zjNoise" x="0" y="0" width="100%" height="100%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency=".63"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
      </defs>
      <path fill="url(#zjDawn)" d="M0 0h1380v364H0z" />
      <ellipse cx="962" cy="205" rx="388" ry="251" fill="url(#zjGlow)" />
      {series(140, () => (
        <circle
          cx={rand() * 1380}
          cy={rand() * 238}
          r={rand() * 1.25 + 0.25}
          fill="white"
          opacity={rand() * 0.65 + 0.26}
        />
      ))}
      <g className="starField">
        <g opacity=".65" fill="none" stroke={blue} strokeWidth=".7">
          <path
            d="M525 303Q780 -70 1395 55M550 2Q840 252 1430 173"
            strokeDasharray="2 6"
          />
          <path
            d="M417 301Q1016 -84 1432 169M516 155L624 103L687 119L742 61L790 87M1154 191L1200 135L1257 147L1326 86"
            opacity=".64"
          />
        </g>
        {[
          [624, 103, 6],
          [687, 119, 3],
          [742, 61, 8],
          [790, 87, 3],
          [1154, 191, 5],
          [1200, 135, 3],
          [1257, 147, 7],
          [1326, 86, 4],
          [849, 31, 4],
          [1090, 48, 8],
          [1105, 202, 4],
          [725, 182, 5],
          [1218, 47, 5],
        ].map(([x, y, r], i) => (
          <g key={i}>
            {ray(x, y, r, i % 3 === 0 ? ochre : blue)}
            <circle cx={x} cy={y} r="1.3" fill="#fffce2" />
          </g>
        ))}
      </g>
      <g className="starFlight" opacity="0">
        <path
          d="M1145 96L1292 34"
          stroke="url(#zjFlight)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        {ray(1145, 96, 8, "#fff9d9")}
      </g>
      <g transform="translate(966 141)">
        <g className="risingMoon">
          <g className="skyDial">
            <g fill="none" stroke={blue} opacity=".66">
              <circle r="118" strokeWidth=".65" />
              <circle r="127" strokeWidth=".9" strokeDasharray="1 5" />
              <circle r="97" strokeWidth=".65" />
              <circle r="96" strokeWidth=".5" />
              <ellipse
                rx="238"
                ry="74"
                transform="rotate(-18)"
                strokeWidth=".8"
              />
              <ellipse
                rx="172"
                ry="60"
                transform="rotate(25)"
                strokeWidth=".65"
              />
            </g>
            {series(96, (i) => (
              <path
                transform={`rotate(${i * 3.75})`}
                d={`M0 -77V-${i % 12 === 0 ? 115 : i % 4 === 0 ? 93 : 84}`}
                stroke={ochre}
                strokeWidth={i % 4 === 0 ? 1 : 0.7}
                opacity=".85"
              />
            ))}
          </g>
          <circle r="71" fill="url(#zjSun)" stroke={ochre} strokeWidth="1" />
          <g clipPath="url(#zjCrescent)" transform="rotate(-12)">
            <circle r="72" fill="url(#zjMoon)" />
            {series(21, (i) => (
              <circle
                r={33 + i * 2}
                cx="16"
                cy="-19"
                stroke="white"
                strokeWidth=".46"
                fill="none"
                opacity=".65"
              />
            ))}
            {series(100, () => (
              <circle
                cx={rand() * 142 - 71}
                cy={rand() * 142 - 71}
                r={rand() * 1.35 + 0.2}
                fill="white"
                opacity=".8"
              />
            ))}
            {ray(-42, -2, 7, "white")}
            {ray(-24, 40, 5, "white")}
          </g>
          <g fill="none" stroke={ochre} strokeWidth=".75">
            <circle cx="18" cy="-17" r="17" strokeDasharray="1 3" />
            <path d="M-7 -17H43M18 -42V8M7-28L29-6M7-6L29-28" />
          </g>
          {ray(18, -17, 14, ochre)}
          <path
            d="M-148 -50Q-105 57 59 26T227 -76"
            fill="none"
            stroke="#fdf9df"
            strokeWidth="1.35"
          />
          <g className="skyBeads">
            <circle cx="-118" cy="0" r="6" fill="#fef3d7" stroke={ochre} />
            <circle cx="91" cy="-75" r="8" fill={blue} stroke="#f9edda" />
            <circle cy="-118" r="3" fill={ochre} />
            {ray(0, -118, 10, "white")}
            <circle cx="142" cy="64" r="4.5" fill="#fff5cb" stroke={ochre} />
          </g>
          <g className="wanderer">
            <g transform="translate(-198 70) rotate(-24)">
              <circle r="15" fill="#eda376" />
              <ellipse
                rx="28"
                ry="5"
                stroke={blue}
                fill="none"
                strokeWidth=".85"
              />
              <path
                d="M-13 1Q0 6 14 1"
                fill="none"
                stroke="#fff6e5"
                strokeWidth="3"
              />
            </g>
          </g>
        </g>
      </g>
      {["#d4c3d2", "#b7b3d1", "#919dc7"].map((c, i) => (
        <polygon
          key={i}
          fill={c}
          points={`0,364 ${ridge(249 + i * 15, 20 + i * 9)} 1380,364`}
        />
      ))}
      <path d="M0 265H1380V364H0Z" fill="url(#zjLake)" />
      <g className="waterLines">
        {series(190, (i) => {
          const y = rand() * 99;
          const x = i % 2 ? 966 + (rand() - 0.5) * (y * 2 + 14) : rand() * 1380;
          return (
            <line
              x1={x}
              y1={265 + y}
              x2={x + rand() * 45 + 2}
              y2={265 + y}
              opacity={rand() * 0.64}
              stroke={i % 2 ? "#fff9d9" : blue}
              strokeWidth={i % 2 ? 1.6 : 0.5}
            />
          );
        })}
      </g>
      {["#8793bd", "#606fa6", "#384e85"].map((c, i) => (
        <g key={i}>
          <polygon
            points={`0,364 ${ridge(314 + i * 28, i + 1)
              .split(" ")
              .slice(0, 580 - i * 50)
              .join(
                " ",
              )} ${880 - i * 75},${299 + i * 29} ${795 - i * 75},${306 + i * 29} ${822 - i * 75},${308 + i * 29} ${600 - i * 75},${314 + i * 29} 0,364`}
            fill={c}
          />
          <polygon
            points={`1380,364 1380,${310 + i * 29} ${1138 + i * 83},${295 + i * 29} ${1160 + i * 83},${292 + i * 29} ${1075 + i * 83},${287 + i * 29} ${ridge(
              306 + i * 23,
              i + 10,
            )
              .split(" ")
              .slice(740 + i * 60)
              .join(" ")}`}
            fill={c}
          />
        </g>
      ))}

      <g className="lakeBoat">
        <path
          stroke="#fff8df"
          strokeWidth=".9"
          opacity=".89"
          d="M1051 304h38m-29 3h17m-49-1h13"
        />
        <path d="M1032 299h28l-4 4h-19Z" fill="#344677" />
        <path d="M1045 297v-26l-12 26Zm2 0v-20l10 20Z" fill="#fffbe8" />
      </g>
      <path d="M0 0h1380v364H0z" fill="url(#zjMist)" />
      <path
        d="M0 0h1380v364H0z"
        filter="url(#zjNoise)"
        opacity=".15"
        style={{ mixBlendMode: "multiply" }}
      />
    </svg>
  );
});
export function Seal({ index: i }: { index: number }) {
  const stroke = "currentColor";
  return (
    <svg
      viewBox="-56 -56 112 112"
      className="zjSeal"
      aria-hidden="true"
      stroke={stroke}
      strokeWidth="1.05"
      fill="none"
    >
      <circle r="43" strokeDasharray="1 4" opacity=".68" />
      {i === 0 && (
        <>
          {series(40, (n) => (
            <path
              transform={`rotate(${n * 9})`}
              d={n % 2 ? "M0-23V-31" : "M0-21V-39"}
            />
          ))}
          <circle r="20" fill={stroke} fillOpacity=".14" />
          <circle r="16" />
          {ray(0, 0, 9, stroke)}
        </>
      )}
      {i === 1 && (
        <>
          <path
            d="M-3-32A32 32 0 1 0 32 5A29 29 0 0 1-3-32"
            fill={stroke}
            fillOpacity=".14"
          />
          <path d="M-10-28Q-33 23 29 10M-15-26Q-36 26 26 15M-20-23Q-36 30 23 19" />
          {ray(12, -12, 10, stroke)}
          {ray(27, -25, 4, stroke)}
        </>
      )}
      {i === 2 && (
        <g transform="rotate(-25)">
          <circle cx="-13" r="23" fill={stroke} fillOpacity=".1" />
          <circle cx="13" r="23" fill={stroke} fillOpacity=".1" />
          <ellipse rx="47" ry="10" />
          <circle cx="38" cy="-6" r="3" fill={stroke} />
          {ray(0, 0, 7, stroke)}
        </g>
      )}
      {i === 3 && (
        <>
          <circle r="33" />
          <circle r="29" strokeDasharray="1 4" />
          <path d="M0-34V34M-34 0H34" opacity=".5" />
          <path d="M19-26L7 5L-19 26L-7-5Z" fill={stroke} fillOpacity=".14" />
          <path d="M19-26L7 5L-7-5Z" fill={stroke} />
          <circle r="4" fill="white" />
        </>
      )}
      {ray(-32, -27, 5, stroke)}
      {ray(32, 29, 4, stroke)}
    </svg>
  );
}
