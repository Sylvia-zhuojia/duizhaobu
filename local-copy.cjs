// Build two distinct local copies. npm run build never reads any private file.
// The launcher has only a relative link. No edition data is written to site/.
const fs = require("node:fs");
const path = require("node:path");
const { analyze } = require("./astro-dialogue/scripts/cross.cjs");
function inject(html, extra) {
  const marker = "<script>const DB={";
  if (!html.includes(marker)) throw Error("工作台文件版本不匹配");
  const data = JSON.stringify(extra).replaceAll("<", "\\u003c");
  return html.replace(marker, () => marker + data.slice(1, -1) + ",");
}
function localCopies(html, editions, href) {
  if (!Array.isArray(editions) || !editions.length) throw Error("先选择记录");
  for (const { title, record, profile, dateReading, pairStudy } of editions) {
    if (pairStudy) {
      const { find, types } = require("./pair-view");
      const people = editions
        .filter(
          (e) =>
            e.profile &&
            pairStudy.people.some((p) => p.bio.id === e.profile.id),
        )
        .map((e) => require("./profiles").toPerson(e.profile));
      if (
        !Object.hasOwn(types, pairStudy.relation) ||
        !find(
          {
            joined: true,
            joint_consent: true,
            relation: pairStudy.relation,
            people,
          },
          [{ pairStudy }],
        )
      )
        throw Error("请核对合盘双方的档案、关系和共同许可");
    }
    if (
      !title ||
      record.mode !== "person" ||
      record.scene !== "全部" ||
      record.people.length !== 1 ||
      record.demo ||
      (record.other && (record.consent !== true || !profile)) ||
      (profile &&
        (!profile.id ||
          profile.id !== record.people[0].bio?.id ||
          profile.name !==
            (record.other ? record.name : record.people[0].bio?.name) ||
          profile.other !== Boolean(record.other) ||
          JSON.stringify(profile.rows.map((r) => r.basis)) !==
            JSON.stringify(record.people[0].rows.map((r) => r.basis)))) ||
      (dateReading && (!dateReading.dateOnly || record.people[0].sky)) ||
      !record.finished ||
      !analyze(record).reading.sources
    )
      throw Error("只可放入本人或已获同意的完整单人记录");
  }
  if (!href.startsWith("../") || !href.endsWith(".html"))
    throw Error("请使用相邻目录的相对路径");
  return {
    personal: inject(html, { editions }).replace(
      /<title>.*?<\/title>/,
      "<title>兔不乖·知间 ZHIJIAN · 本机私人版</title>",
    ),
    launcher: inject(html, { personalHref: href }),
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
