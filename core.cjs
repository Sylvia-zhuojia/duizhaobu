const crypto = require("node:crypto");
const { Buffer } = require("node:buffer");
const providers = require("./models");
const hash = (x) => crypto.createHash("sha256").update(x).digest("hex");
const random = () => crypto.randomBytes(32).toString("hex");
function fail(status, message) {
  throw Object.assign(new Error(message), { httpStatus: status });
}
function handler({
  db,
  transaction,
  origin,
  preview = false,
  send,
  fetchModel = fetch,
  now = Date.now,
  home,
  secret = random(),
}) {
  const url = new URL(origin),
    local = ["localhost", "127.0.0.1"].includes(url.hostname);
  if (
    origin !== url.origin ||
    (!local && url.protocol !== "https:") ||
    (preview && !local)
  )
    throw Error("公网服务需要 HTTPS，预览仅限本机");
  const secure = url.protocol === "https:",
    cookie = secure ? "__Host-dz" : "dz_local";
  db.exec(`
 CREATE TABLE IF NOT EXISTS otp (email TEXT PRIMARY KEY, code TEXT, expiry INTEGER, remaining INTEGER);
 CREATE TABLE IF NOT EXISTS quota (name TEXT PRIMARY KEY, expiry INTEGER, count INTEGER);
 CREATE TABLE IF NOT EXISTS session (id TEXT PRIMARY KEY, account TEXT NOT NULL, expires INTEGER);
 CREATE TABLE IF NOT EXISTS items (account TEXT NOT NULL, kind TEXT NOT NULL, id TEXT NOT NULL, rev INTEGER NOT NULL, updated INTEGER, body TEXT, PRIMARY KEY(account,kind,id));
 CREATE INDEX IF NOT EXISTS sort_items ON items(account,kind,updated);`);
  const q = (sql) => db.prepare(sql);
  function rate(key, max, ms) {
    const window = q("SELECT count,expiry FROM quota WHERE name=?").get(key);
    if (!window || window.expiry <= now())
      q("INSERT OR REPLACE INTO quota VALUES(?,?,1)").run(key, now() + ms);
    else {
      if (window.count >= max) fail(429, "操作频繁，请稍后再试。");
      q("UPDATE quota SET count=count+1 WHERE name=?").run(key);
    }
  }
  const key = secret;
  const otpHash = (email, otp) =>
    crypto
      .createHmac("sha256", key)
      .update(email + "|" + otp)
      .digest();
  return async (req, res) => {
    const reply = (s, v) => {
      res.writeHead(s, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify(v));
    };
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader("X-Frame-Options", "DENY");
    try {
      if (req.headers.host !== url.host) fail(400, "站点地址不匹配");
      if (
        req.method === "GET" &&
        ["/", "/index.html"].includes(req.url.split("?")[0])
      ) {
        res.setHeader("Content-Type", "text/html;charset=utf-8");
        res.end(home());
        return;
      }
      if (req.url === "/healthz" && req.method === "GET")
        return reply(200, { ok: true });
      if (req.method !== "POST" || !req.url.startsWith("/api/"))
        fail(404, "没有这个接口");
      if (
        req.headers.origin !== origin ||
        req.headers["content-type"] !== "application/json" ||
        req.headers["x-dz"] !== "1"
      )
        fail(403, "请从工作台打开");
      let buf = [],
        len = 0;
      for await (const c of req) {
        len += c.length;
        if (len > 6000000) fail(413, "资料过大，请分批保存。");
        buf.push(c);
      }
      let body;
      try {
        body = JSON.parse(Buffer.concat(buf).toString());
      } catch {
        fail(400, "资料格式有误");
      }
      if (!body || typeof body !== "object") fail(400, "请求不完整");
      const act = req.url.slice(5),
        token =
          (req.headers.cookie || "")
            .split(/;\s*/)
            .find((x) => x.startsWith(cookie + "="))
            ?.slice(cookie.length + 1) || "";
      const sid = hash(token),
        session = q("SELECT account FROM session WHERE id=? AND expires>?").get(
          sid,
          now(),
        );
      const account = session?.account || "";
      const setCookie = (v, max) =>
        res.setHeader(
          "Set-Cookie",
          cookie +
            "=" +
            v +
            "; Path=/; HttpOnly; SameSite=Lax; Max-Age=" +
            max +
            (secure ? "; Secure" : ""),
        );
      if (act === "me")
        return reply(200, {
          email: account,
          preview,
          enabled: !!send || preview,
          hasBook:
            !!account &&
            !preview &&
            !!q(
              "SELECT 1 FROM items WHERE account=? AND kind='library' AND id='interactive-editions-v1'",
            ).get(account),
        });
      if (act === "code" || act === "login") {
        const email = String(body.email || "")
          .trim()
          .toLowerCase();
        if (
          email.length > 250 ||
          !/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(email)
        )
          fail(400, "请填写有效邮箱。");
        if (preview && !email.endsWith(".test"))
          fail(400, "演示环境仅支持 .test 结尾的虚构邮箱。");
        q("DELETE FROM quota WHERE expiry<=?").run(now());
        q("DELETE FROM otp WHERE expiry<=?").run(now());
        rate("auth:" + req.socket.remoteAddress, 100, 600000);
        if (act === "code") {
          if (!preview && !send)
            fail(503, "邮箱登录暂未开放，仍可使用访客模式。");
          rate("code:" + email, 1, 60000);
          rate("hour:" + email, 6, 3600000);
          rate("total", 80, 3600000);
          const code = String(crypto.randomInt(100000, 1000000));
          const sum = otpHash(email, code).toString("hex");
          q("INSERT OR REPLACE INTO otp VALUES(?,?,?,5)").run(
            email,
            sum,
            now() + 600000,
          );
          if (!preview)
            try {
              await send(email, code);
            } catch {
              q("DELETE FROM otp WHERE email=? AND code=?").run(email, sum);
              fail(502, "邮件发送失败，请稍后重试或联系管理员。");
            }
          return reply(200, preview ? { previewCode: code } : { sent: true });
        }
        const entry = q("SELECT * FROM otp WHERE email=?").get(email);
        if (
          !entry ||
          entry.expiry <= now() ||
          entry.remaining < 1 ||
          !crypto.timingSafeEqual(
            Buffer.from(entry.code, "hex"),
            otpHash(email, String(body.code)),
          )
        ) {
          if (entry)
            q("UPDATE otp SET remaining=remaining-1 WHERE email=?").run(email);
          fail(401, "验证码无效或已过期，请重新核对。");
        }
        q("DELETE FROM otp WHERE email=?").run(email);
        const fresh = random();
        q("DELETE FROM session WHERE expires<=? OR id=?").run(now(), sid);
        q("INSERT INTO session VALUES(?,?,?)").run(
          hash(fresh),
          email,
          now() + 7 * 86400000,
        );
        setCookie(fresh, 604800);
        return reply(200, { email });
      }
      if (act === "logout") {
        q("DELETE FROM session WHERE id=?").run(sid);
        setCookie("", 0);
        return reply(200, { ok: true });
      }
      if (!account || body.account !== account)
        fail(401, "登录已失效或账号已切换，请刷新后登录。");
      if (act === "ai") {
        rate("model:" + account, 24, 60000);
        const { provider, model, apiKey, input } = body;
        if (
          !Object.hasOwn(providers.catalog, provider) ||
          ![model, apiKey, input].every(
            (t) => typeof t === "string" && t.trim(),
          ) ||
          input.length > 80000 ||
          model.length > 150 ||
          apiKey.length > 2048
        )
          fail(400, "请核对模型、密钥和资料长度。");
        let instruction;
        if (body.stage !== undefined) {
          if (
            !Number.isInteger(body.stage) ||
            body.stage < 0 ||
            body.stage > 2 ||
            !Object.hasOwn(
              require("./astro-dialogue/scripts/relations.cjs").kinds,
              body.relation,
            )
          )
            fail(400, "请核对分析角色。");
          instruction = require("./pair-ai").plan(body.relation)[body.stage]
            .prompt;
        }
        const { url, options } = providers.request(
          provider,
          model,
          apiKey,
          input,
          undefined,
          instruction,
        );
        let data;
        try {
          const r = await fetchModel(url, {
            ...options,
            signal: AbortSignal.timeout(120000),
            redirect: "error",
          });
          if (!r.ok)
            fail(
              502,
              "AI 服务返回 " + r.status + "，请核对密钥、模型权限与余额。",
            );
          data = providers.answer(await r.json());
        } catch (e) {
          if (e.httpStatus) throw e;
          fail(502, "AI 服务暂时无法响应，请检查网络与模型。");
        }
        if (!data) fail(502, "没有收到可显示的文字。");
        return reply(200, { answer: data });
      }
      const { kind, id } = body;
      if (!["person", "record", "ai", "library"].includes(kind))
        fail(400, "类型有误");
      if (act === "list") {
        const fields =
          kind === "person"
            ? "id,updated,rev,body"
            : "id,updated,rev,json_extract(body,'$.title') AS title";
        return reply(
          200,
          q(
            "SELECT " +
              fields +
              " FROM items WHERE account=? AND kind=? ORDER BY updated DESC",
          )
            .all(account, kind)
            .map((x) => (x.body ? { ...x, body: JSON.parse(x.body) } : x)),
        );
      }
      if (act === "write") {
        const items = body.items;
        if (!Array.isArray(items) || !items.length || items.length > 2000)
          fail(400, "需要 1 至 2000 条记录。");
        const saved = [];
        transaction(() => {
          for (const item of items) {
            const { id, body: v, rev } = item;
            if (
              typeof id !== "string" ||
              !/^[a-z0-9-]{6,80}$/.test(id) ||
              !Number.isSafeInteger(rev) ||
              rev < 0 ||
              !v ||
              typeof v !== "object" ||
              (kind === "person"
                ? v.id !== id || !Array.isArray(v.rows) || v.rows.length !== 5
                : typeof v.title !== "string")
            )
              fail(400, "请核对记录内容。");
            const updated = now(),
              json = JSON.stringify(v);
            if (Buffer.byteLength(json) > 1800000)
              fail(413, "单条记录过大，请拆分后保存。");
            const result =
              rev === 0
                ? q("INSERT OR IGNORE INTO items VALUES(?,?,?,1,?,?)").run(
                    account,
                    kind,
                    id,
                    updated,
                    json,
                  )
                : q(
                    "UPDATE items SET body=?,updated=?,rev=rev+1 WHERE account=? AND kind=? AND id=? AND rev=?",
                  ).run(json, updated, account, kind, id, rev);
            if (!result.changes)
              fail(409, "其他设备已更新这份资料，请刷新核对，未覆盖原记录。");
            saved.push({ id, rev: rev + 1 });
          }
        });
        return reply(200, saved);
      }
      if (act === "read" && typeof id === "string") {
        const row = q(
          "SELECT body,rev FROM items WHERE account=? AND kind=? AND id=?",
        ).get(account, kind, id);
        if (!row) fail(404, "未找到记录。");
        return reply(200, { ...row, body: JSON.parse(row.body) });
      }
      if (
        act === "delete" &&
        typeof id === "string" &&
        Number.isInteger(body.rev)
      ) {
        if (
          !q(
            "DELETE FROM items WHERE account=? AND kind=? AND id=? AND rev=?",
          ).run(account, kind, id, body.rev).changes
        )
          fail(409, "资料已更新，请刷新核对。");
        return reply(200, { ok: true });
      }
      fail(404, "未找到操作");
    } catch (e) {
      if (!res.headersSent)
        reply(e.httpStatus || 500, {
          error: e.httpStatus ? e.message : "服务暂不可用，请重试。",
        });
    }
  };
}
module.exports = { handler };
