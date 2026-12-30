const fs = require("fs"),
  es = require("esbuild");
const r = "astro-dialogue/references/";
let read = (x) => fs.readFileSync(x, "utf8"),
  json = (x) => JSON.parse(read(r + x + ".json"));
let a = json("cards"),
  b = json("cn/cards"),
  data = {
    floating: require("./kit/floating-assets.cjs")(),
    cards: a.cards.concat(b.cards),
    refs: { ...a.refs, ...b.refs },
    demo: json("cn/example"),
    personalDemo: JSON.parse(read("personal-demo.json")),
    samplePair: JSON.parse(read("pair-demo.json")),
    brand:
      "data:image/png;base64," +
      fs.readFileSync("kit/duizhaobu.png").toString("base64"),
    docs: {},
    bookCSS: read("book.css"),
    pairCSS: read("pair.css"),
  };
for (let k of [
  "easy",
  "depth",
  "report-guide",
  "xiaoyu",
  "workshops",
  "teachings",
  "sources",
  "analysis",
  "fieldwork",
  "cn/cross",
  "cn/bazi",
  "cn/ziwei",
  "cn/audit",
])
  if (fs.existsSync(r + k + ".md")) data.docs[k] = read(r + k + ".md");
data.docs.license = "# 开源组件许可\n" + read(r + "cn/THIRD-PARTY.txt");
fs.mkdirSync("site", { recursive: true });
data.docs.license +=
  "\n" +
  read("kit/LICENSE") +
  "\n" +
  read("kit/character.txt") +
  "\n" +
  read("kit/dependencies.txt");
const code = es.buildSync({
  entryPoints: ["ui.js"],
  platform: "browser",
  bundle: true,
  external: ["fs"],
  minify: true,
  write: false,
  target: "es2021",
}).outputFiles[0].text;
fs.writeFileSync(
  "site/交叉验证工作台.html",
  read("ui.html")
    .replace(
      "<title>",
      '<link rel="icon" type="image/png" href="' + data.brand + '"><title>',
    )
    .replace(
      "</style>",
      read("kit/kit.css") +
        read("studio.css") +
        read("workspace.css") +
        data.bookCSS +
        data.pairCSS +
        read("pair-score.css") +
        read("relation-ui.css") +
        read("dawn.css") +
        read("interaction.css") +
        read("kit/floating.css") +
        "</style>",
    ) +
    "<script>const DB=" +
    JSON.stringify(data).replaceAll("<", "\\u003c") +
    ";\n" +
    code.replaceAll("</script", "<\\/script") +
    "</script></body></html>",
);
// Deploy only the generic workbench, never private builds or user data.
fs.mkdirSync(".public-app", { recursive: true });
fs.copyFileSync("site/交叉验证工作台.html", ".public-app/index.html");
fs.writeFileSync(
  ".public-app/_headers",
  "/*\n  X-Content-Type-Options: nosniff\n  X-Frame-Options: DENY\n  Referrer-Policy: no-referrer\n  Cache-Control: no-store\n",
);
