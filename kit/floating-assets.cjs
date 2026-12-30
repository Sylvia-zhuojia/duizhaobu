const fs = require("node:fs"),
  path = require("node:path");
module.exports = function liveAssets() {
  const dir = path.resolve(__dirname, "../docs/floating-light/src");
  const { media } = require(path.join(dir, "build.cjs"));
  const keys = [
    "ico",
    "logo",
    "deepCards",
    "deepDial",
    "pearls",
    "gilt",
    "light",
    "gem",
  ];
  const css = ["style", "depth", "pages", "access"]
    .map((x) => fs.readFileSync(path.join(dir, x + ".css"), "utf8"))
    .join("\n");
  return {
    media: Object.fromEntries(keys.map((k) => [k, media[k]])),
    css:
      css +
      `
 :host{display:block;font:15px/1.5 "PingFang SC","Microsoft Yahei",sans-serif;--song:"Songti SC","STSong","Noto Serif CJK SC",serif;color:#263751;--mobile-ivory:#faf6ed}
 .user .signout{padding-inline:13px;gap:5px}
 .user .signout[data-a="account"]{min-width:0}
 .site .pill{max-width:210px;overflow:hidden}
 .issue:not(:empty){color:#97372c}
 @media(max-width:730px){.site.gl{background-color:#faf6ed}.site>header .user .signout{font-size:12px;padding:0 9px;min-width:0}.site>header .user{gap:4px}.site>header .user .round{display:none}}
 `,
  };
};
