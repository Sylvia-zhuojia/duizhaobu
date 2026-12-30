// Four illustrated windows. These are wayfinding symbols, not calculated charts.
import { memo, useId } from "react";
const inks = [
  ["#de8840", "#ffe39f", "#f7c98d", "#fffae6", "#af5229"],
  ["#8870bf", "#e5d5fa", "#847fc9", "#fdf4ed", "#564387"],
  ["#c66e78", "#fbd1c3", "#ef9a96", "#ffebd0", "#983f54"],
  ["#31858c", "#bce6df", "#83c7ce", "#faf5d4", "#246269"],
];
const each = (n: number, f: (i: number) => React.ReactNode) =>
  Array.from({ length: n }, (_, i) => <g key={i}>{f(i)}</g>);
function twinkle(x: number, y: number, r: number, c: string) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${r / 10})`}
      fill={c}
      d="M0 -14Q1 -1 10 0Q1 1 0 14Q-1 1 -10 0Q-1 -1 0 -14Z"
    />
  );
}
export const Bookplate = memo(function Bookplate({ type }: { type: number }) {
  const [ink, haze, sky, light, deep] = inks[type],
    id = useId().replace(/[^\w-]/g, "");
  const arch = "M7 145V69A57 57 0 0 1 121 69V145Z";
  return (
    <svg
      className="bookplate"
      aria-hidden="true"
      viewBox="0 0 128 157"
      fill="none"
    >
      <defs>
        <clipPath id={id + "frame"}>
          <path d={arch} />
        </clipPath>
        <linearGradient id={id + "bg"} x2="0" y2="1">
          <stop stopColor={sky} />
          <stop offset=".66" stopColor={light} />
          <stop offset="1" stopColor={haze} />
        </linearGradient>
        <linearGradient id={id + "glow"} x2=".6" y2="1">
          <stop stopColor={light} />
          <stop offset="1" stopColor={ink} />
        </linearGradient>
        <pattern
          id={id + "pores"}
          width="4"
          height="4"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="2" cy="1" r=".45" fill={deep} />
        </pattern>
      </defs>
      <g clipPath={`url(#${id}frame)`}>
        <path d={arch} fill={`url(#${id}bg)`} />
        {each(32, (i) => (
          <circle
            cx={((i * 71) % 112) + 6}
            cy={((i * 11) % 79) + 18}
            r={i % 3 === 0 ? 1.1 : 0.55}
            fill={light}
          />
        ))}
        <g className="luminary">
          {type === 0 && (
            <g transform="translate(64 72)">
              <g className="sunRays">
                {each(52, (i) => (
                  <path
                    transform={`rotate(${(i * 360) / 52})`}
                    d={i % 2 ? "M0 -28v-7" : "M0 -28v-16"}
                    stroke={deep}
                    opacity=".77"
                    strokeWidth={i % 2 ? 1 : 0.72}
                  />
                ))}
              </g>
              <circle r="26" fill="#ffefae" stroke={ink} />
              <circle r="22" fill={`url(#${id}glow)`} />
              {each(8, (i) => (
                <path
                  transform={`rotate(${i * 45})`}
                  d="M0 -18L1 -5L0 -2L-1 -5Z"
                  fill={light}
                />
              ))}
              {twinkle(0, 0, 11, "#fffee2")}
            </g>
          )}
          {type === 1 && (
            <>
              <circle
                cx="62"
                cy="70"
                r="37"
                stroke="#fff9dc"
                strokeDasharray="1 3"
              />
              <path
                d="M70 36A33 33 0 1 0 94 83A30 30 0 0 1 70 36Z"
                fill="#fff5d3"
                stroke={deep}
                strokeWidth=".65"
              />
              <path
                d="M61 40Q30 85 88 89M56 44Q25 84 81 94M47 49Q23 84 74 96"
                stroke="#dcad7e"
                strokeWidth=".7"
              />
              <g className="moonSpark">{twinkle(81, 58, 11, "#fffadd")}</g>
              {twinkle(94, 44, 4, "white")}
            </>
          )}
          {type === 2 && (
            <g transform="translate(64 69) rotate(-19)">
              <ellipse rx="55" ry="19" stroke={deep} strokeWidth=".9" />
              <ellipse
                rx="53"
                ry="20"
                transform="rotate(65)"
                stroke={deep}
                strokeWidth=".65"
                strokeDasharray="2 3"
              />
              {[-1, 1].map((k) => (
                <g key={k} transform={`translate(${k * 17} 0)`}>
                  <g className={k < 0 ? "twinLeft" : "twinRight"}>
                    <circle
                      r="23"
                      fill={k < 0 ? "#fff4c7" : "#d77e83"}
                      opacity=".81"
                      stroke={deep}
                    />
                    {each(5, (i) => (
                      <circle
                        r={20 - 2 * i}
                        stroke="#fff7d4"
                        opacity=".8"
                        strokeWidth=".75"
                      />
                    ))}
                  </g>
                </g>
              ))}
              <path
                d="M-55 0A55 19 0 0 0 55 0"
                stroke={deep}
                strokeWidth=".9"
              />
              <g className="twinSpark">{twinkle(0, 0, 10, "#fffcf5")}</g>
              <circle cx="-46" cy="10" r="3" fill={deep} />
              <circle cx="40" cy="-13" r="3" fill={light} />
            </g>
          )}
          {type === 3 && (
            <g transform="translate(64 69)">
              <circle r="36" stroke={deep} strokeWidth=".7" />
              <circle
                r="30"
                stroke={ink}
                strokeDasharray="1 3"
                strokeWidth="4"
              />
              <g className="compassNeedle">
                {each(8, (i) => (
                  <g
                    transform={`rotate(${i * 45 + 20}) scale(${i % 2 ? 0.57 : 1})`}
                  >
                    <path d="M0 -43L-6 -6L0 0Z" fill={deep} />
                    <path
                      d="M0 -43L6 -6L0 0Z"
                      fill="#fff8d5"
                      stroke={deep}
                      strokeWidth=".67"
                    />
                  </g>
                ))}
              </g>
              <circle r="6" fill={light} stroke={deep} />
              <circle r="2" fill={deep} />
            </g>
          )}
        </g>
        {twinkle(20, 76, 4, light)}
        {twinkle(105, 65, 4, light)}
        {twinkle(42, 29, 3, light)}
        <path
          d="M4 83Q21 96 26 92L47 109L68 114L98 95L105 98L126 83V148H4Z"
          fill={sky}
        />
        <path
          d="M3 97Q25 104 43 113T87 113L105 101L126 97V148H3Z"
          fill={ink}
          opacity=".55"
        />
        <path d="M0 112H128V146H0Z" fill={haze} />
        <g className="inlet">
          {each(28, (i) => (
            <path
              d={`M${(i * 71) % 101} ${114 + i}h${(i % 6) * 6 + 12}`}
              stroke={i % 2 ? ink : light}
              strokeWidth=".7"
            />
          ))}
        </g>
        <path
          d="M0 102Q13 109 43 117L26 119L51 122L16 127L89 145H0ZM128 104L85 116L99 117L92 120L127 117ZM128 119L74 132L88 132L55 148H128Z"
          fill={ink}
        />
        <path
          d="M0 124Q30 129 62 147H0ZM128 109Q109 129 67 147H128Z"
          fill={deep}
        />
        <path d={arch} fill={`url(#${id}pores)`} opacity=".28" />
      </g>
      <path d={arch} stroke={ink} strokeWidth="1" />
      <path
        d="M3 149V69A61 61 0 0 1 125 69V149Z"
        stroke={ink}
        opacity=".8"
        strokeWidth=".85"
      />
      {twinkle(64, 9, 6, deep)}
      {twinkle(64, 148, 5, light)}
    </svg>
  );
});
