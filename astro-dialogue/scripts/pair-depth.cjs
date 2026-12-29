const { LunarUtil } = require("./cn-vendor.cjs");
const readings = {
  比肩: "两个人都想保有自己的做法。轮流牵头比每一步都争主导容易。",
  劫财: "愿意一起投入时，先说明共同资源怎样分配，谁能决定增加开支。",
  食神: "容易借分享和照顾表达善意。观察付出有没有得到回应，避免一个人长期包办。",
  伤官: "更容易说出哪里可以改。对方只是想被听见时，建议可以晚一点再提。",
  正财: "重视投入有没有得到具体结果。时间、费用和收尾由谁承担，适合事先讲清。",
  偏财: "容易看到临时机会和多种资源。共同决定前，给对方保留拒绝或调整的余地。",
  正官: "重视约定和责任。既要说清标准，也要让对方参与制定规则。",
  七杀: "容易留意时限和压力。先分清哪些事真的紧急，哪些只是希望早点有答案。",
  正印: "重视得到支持和理解。安慰与代替对方决定，需要分开。",
  偏印: "可能习惯先听建议，再自己消化。给出时间，也明确何时回应。",
};
function east(a, b) {
  return [a, b].map((p, i) => {
    const other = i ? a : b,
      dm = p[2][0],
      target = other[2][0];
    const god = LunarUtil.SHI_SHEN[dm + target];
    return [
      i ? "B 看 A" : "A 看 B",
      dm + " 为日主",
      target + " · " + god,
      readings[god],
    ];
  });
}
function matrix(bodies, a, b) {
  const cells = ["同座", "—", "六合", "刑", "拱", "—", "对冲"];
  return [
    ["A ↓ B →", ...bodies],
    ...a.map((x, i) => [
      bodies[i],
      ...b.map((y) => {
        const n = Math.abs(Math.floor(x / 30) - Math.floor(y / 30)) % 12;
        return cells[Math.min(n, 12 - n)];
      }),
    ]),
  ];
}
module.exports = { east, matrix };
