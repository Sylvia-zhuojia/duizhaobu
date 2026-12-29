import { DurableObject } from "cloudflare:workers";
import { connect } from "cloudflare:sockets";
import { Buffer } from "node:buffer";
import core from "./core.cjs";

// Only the Gmail submission server may receive the deployment's mail credential.
async function sendCode(env, to, code) {
  const from = env.GMAIL_USER;
  if (!/^[\w.+-]+@gmail\.com$/i.test(from)) throw Error("sender");
  const socket = connect(
    { hostname: "smtp.gmail.com", port: 465 },
    { secureTransport: "on" },
  );
  const writer = socket.writable.getWriter(),
    reader = socket.readable.getReader();
  const b64 = (s) => Buffer.from(s, "utf8").toString("base64");
  let text = "";
  async function command(value, expected) {
    if (value) await writer.write(Buffer.from(value + "\r\n"));
    while (true) {
      while (!text.includes("\r\n")) {
        const chunk = await reader.read();
        if (chunk.done || text.length > 64000) throw Error("SMTP unavailable");
        text += Buffer.from(chunk.value).toString();
      }
      const i = text.indexOf("\r\n"),
        line = text.slice(0, i);
      text = text.slice(i + 2);
      if (Number(line.slice(0, 3)) !== expected) throw Error("SMTP rejected");
      if (line[3] !== "-") break;
    }
  }
  const timer = setTimeout(() => socket.close().catch(() => {}), 20000);
  try {
    await command(null, 220);
    await command("EHLO " + new URL(env.ORIGIN).hostname, 250);
    await command(
      "AUTH PLAIN " +
        b64("\0" + from + "\0" + env.GMAIL_APP_PASSWORD.replace(/\s/g, "")),
      235,
    );
    await command("MAIL FROM:<" + from + ">", 250);
    await command("RCPT TO:<" + to + ">", 250);
    await command("DATA", 354);
    const message = [
      "From: =?UTF-8?B?" + b64("兔不乖·知间") + "?= <" + from + ">",
      "To: <" + to + ">",
      "Date: " + new Date().toUTCString(),
      "Subject: =?UTF-8?B?" + b64("兔不乖·知间登录验证码") + "?=",
      "MIME-Version: 1.0",
      "Content-Type: text/plain; charset=utf-8",
      "Content-Transfer-Encoding: base64",
      "",
      b64(
        "你的兔不乖·知间登录验证码为 " +
          code +
          "，10 分钟内有效。请勿转发。若非本人操作，请忽略。",
      )
        .match(/.{1,76}/g)
        .join("\r\n"),
      ".",
    ].join("\r\n");
    await command(message, 250);
  } finally {
    clearTimeout(timer);
    await socket.close().catch(() => {});
  }
}
export class AccountStore extends DurableObject {
  async fetch(request) {
    const { origin, pathname } = new URL(request.url);
    const env = this.env,
      store = this.ctx.storage,
      sql = store.sql;
    if (!this.handle) {
      const db = {
        exec: (s) => sql.exec(s),
        prepare: (s) => ({
          get: (...args) => sql.exec(s, ...args).toArray()[0],
          all: (...args) => sql.exec(s, ...args).toArray(),
          run: (...args) => ({ changes: sql.exec(s, ...args).rowsWritten }),
        }),
      };
      this.handle = core.handler({
        db,
        transaction: (f) => store.transactionSync(f),
        origin,
        secret: env.OTP_SECRET,
        send:
          env.GMAIL_USER && env.GMAIL_APP_PASSWORD && env.OTP_SECRET
            ? (to, c) => sendCode({ ...env, ORIGIN: origin }, to, c)
            : undefined,
      });
    }
    const req = {
      method: request.method,
      url: pathname,
      headers: {
        ...Object.fromEntries(request.headers),
        host: new URL(origin).host,
      },
      socket: {
        remoteAddress: request.headers.get("CF-Connecting-IP") || "unknown",
      },
      async *[Symbol.asyncIterator]() {
        if (request.body) yield* request.body;
      },
    };
    const headers = new Headers();
    let status = 200,
      response;
    const res = {
      setHeader: (k, v) => headers.set(k, v),
      writeHead: (s, h) => {
        status = s;
        for (const k of Object.keys(h)) headers.set(k, h[k]);
      },
      end: (body) => {
        response = new Response(body, { status, headers });
      },
    };
    await this.handle(req, res);
    return response;
  }
}
export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (u.pathname === "/healthz") return Response.json({ ok: true });
    if (!u.pathname.startsWith("/api/"))
      return new Response("Not found", { status: 404 });
    if (req.method !== "POST" || req.headers.get("Origin") !== u.origin)
      return new Response("Unavailable", { status: 403 });
    return env.ACCOUNTS.get(
      env.ACCOUNTS.idFromName("workspace:" + u.host),
    ).fetch(req);
  },
};
