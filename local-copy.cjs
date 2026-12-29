// Build two distinct local copies. npm run build never reads any private file.
// The launcher has only a relative link. No edition data is written to site/.
const fs = require("node:fs");
const path = require("node:path");
function inject(html, extra) {
  const marker = "<script>const DB={";
  if (!html.includes(marker)) throw Error("工作台文件版本不匹配");
  const data = JSON.stringify(extra).replaceAll("<", "\\u003c");
  return html.replace(marker, () => marker + data.slice(1, -1) + ",");
}
function localCopies(html, editions, href, accountUrl) {
  require("./edition-check").validate(editions);
  if (accountUrl) {
    const url = new URL(accountUrl);
    if (url.protocol !== "https:" || url.href !== url.origin + "/")
      throw Error("账号入口必须为 HTTPS 站点根地址");
    accountUrl = url.origin;
  }
  if (!href.startsWith("../") || !href.endsWith(".html"))
    throw Error("请使用相邻目录的相对路径");
  return {
    personal: inject(html, { editions, accountUrl }).replace(
      /<title>.*?<\/title>/,
      "<title>兔不乖·知间 ZHIJIAN · 本机私人版</title>",
    ),
    launcher: inject(html, { personalHref: href, accountUrl }),
  };
}
if (require.main === module) {
  const [config, personal, launcher] = process.argv
    .slice(2)
    .map((v) => path.resolve(v));
  if (!launcher) throw Error("请指定本地资料、私人工作台和本机入口文件");
  const files = [config, personal, launcher];
  for (const f of files) {
    const dir = fs.realpathSync(path.dirname(f));
    if (
      dir === __dirname ||
      dir.startsWith(__dirname + path.sep) ||
      (fs.existsSync(f) && fs.lstatSync(f).isSymbolicLink())
    )
      throw Error("请将本机文件单独存放在项目目录之外");
  }
  if (new Set(files).size !== 3) throw Error("请分开保存三份文件");
  const html = fs.readFileSync(
    path.join(__dirname, "site/交叉验证工作台.html"),
    "utf8",
  );
  const copies = localCopies(
    html,
    JSON.parse(fs.readFileSync(config, "utf8")),
    path
      .relative(path.dirname(launcher), personal)
      .split(path.sep)
      .map(encodeURIComponent)
      .join("/"),
    process.env.ZHIJIAN_ACCOUNT_URL,
  );
  for (const [file, content] of [
    [personal, copies.personal],
    [launcher, copies.launcher],
  ]) {
    const tmp = file + "." + process.pid + ".tmp";
    fs.writeFileSync(tmp, content, { mode: 0o600, flag: "wx" });
    fs.renameSync(tmp, file);
  }
}
module.exports = { localCopies };
