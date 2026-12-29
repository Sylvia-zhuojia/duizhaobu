const fs = require("fs");
let list = [];
for (const [dir, pkg] of Object.entries(
  require("./package-lock.json").packages,
)) {
  if (!dir || !fs.existsSync(dir) || pkg.dev || dir.includes("esbuild"))
    continue;
  const file = fs.readdirSync(dir).find((s) => /^licen[cs]e(\.\w+)?$/i.test(s));
  const title =
    dir.split("node_modules/").pop() + " " + pkg.version + " " + pkg.license;
  if (!file) console.log("check license", title);
  list.push(
    title + "\n" + (file ? fs.readFileSync(dir + "/" + file, "utf-8") : ""),
  );
}
fs.writeFileSync("kit/dependencies.txt", list.join("\n\n"));
