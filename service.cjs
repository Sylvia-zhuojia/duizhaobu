const http = require("node:http"),
  fs = require("node:fs"),
  path = require("node:path");
const { DatabaseSync } = require("node:sqlite");
const { handler } = require("./core.cjs");
function service({ file, ...config }) {
  const db = new DatabaseSync(file);
  db.exec("PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;");
  const transaction = (run) => {
    db.exec("BEGIN IMMEDIATE");
    try {
      run();
      db.exec("COMMIT");
    } catch (e) {
      db.exec("ROLLBACK");
      throw e;
    }
  };
  const server = http.createServer(
    handler({
      ...config,
      db,
      transaction,
      home: () =>
        fs.readFileSync(path.join(__dirname, "site/交叉验证工作台.html")),
    }),
  );
  server.on("close", () => db.close());
  return server;
}
if (require.main === module) {
  process.umask(0o077);
  const env = process.env,
    port = Number(env.PORT || 4318),
    origin = env.PUBLIC_ORIGIN || "http://127.0.0.1:" + port,
    preview = env.MAIL_PREVIEW === "1";
  const base = path.resolve(env.DATA_DIR || "./.private-data");
  fs.mkdirSync(base, { recursive: true, mode: 0o700 });
  let send;
  const sender = require("./mailer.cjs").sender(env);
  if (sender && !preview) {
    const mail = require("nodemailer").createTransport({
      host: sender.host,
      port: sender.port,
      secure: true,
      auth: {
        user: sender.user,
        pass: sender.pass,
      },
      connectionTimeout: 12000,
      socketTimeout: 20000,
      disableFileAccess: true,
      disableUrlAccess: true,
    });
    send = (email, code) =>
      mail.sendMail({
        from: { name: "兔不乖·知间", address: sender.user },
        to: email,
        subject: "兔不乖·知间登录验证码",
        text:
          "本次登录验证码为 " +
          code +
          "，10 分钟内有效。请勿转发给他人。若非本人操作，请忽略。",
      });
  }
  const host =
    !preview && origin.startsWith("https://") ? "0.0.0.0" : "127.0.0.1";
  service({
    origin,
    preview,
    send,
    file: path.join(base, preview ? "preview.sqlite" : "accounts.sqlite"),
  }).listen(port, host, () =>
    console.log(
      "兔不乖·知间 " +
        origin +
        (preview ? " · 虚构邮箱预览" : send ? " · 邮件登录" : " · 发信待配置"),
    ),
  );
}
module.exports = { service };
