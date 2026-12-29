const { service } = require("./service.cjs");
const assert = require("node:assert/strict"),
  fs = require("node:fs"),
  os = require("node:os"),
  path = require("node:path");
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "dz-test-"));
const file = path.join(dir, "test.sqlite");
async function test() {
  let clock = Date.now(),
    message,
    called;
  const { createServer } = require("node:net");
  const temp = createServer();
  await new Promise((r) => temp.listen(0, "127.0.0.1", r));
  const port = temp.address().port;
  await new Promise((r) => temp.close(r));
  const origin = "http://127.0.0.1:" + port;
  const server = service({
    origin,
    file,
    now: () => clock,
    send: async (email, code) => {
      message = { email, code };
    },
    fetchModel: async (url, options) => {
      called = { url, body: JSON.parse(options.body) };
      return Response.json({
        choices: [{ message: { content: "## 示例结果\n一段分析。" } }],
      });
    },
  });
  await new Promise((r) => server.listen(port, "127.0.0.1", r));
  try {
    function device(email) {
      let cookie = "";
      return async (action, data = {}, status = 200) => {
        const response = await fetch(origin + "/api/" + action, {
          method: "POST",
          headers: {
            origin,
            "X-DZ": "1",
            "Content-Type": "application/json",
            cookie,
          },
          body: JSON.stringify({ email, account: email, ...data }),
        });
        const json = await response.json();
        assert.equal(
          response.status,
          status,
          action + " " + JSON.stringify(json),
        );
        if (response.headers.has("set-cookie")) {
          const c = response.headers.get("set-cookie");
          assert.match(c, /HttpOnly/);
          cookie = c.split(";")[0];
        }
        return json;
      };
    }
    async function login(client) {
      assert.deepEqual(await client("code"), { sent: true });
      const { code } = message;
      await client("login", { code });
      assert.equal((await client("me")).email, message.email);
    }
    const a = device("test@example.test"),
      b = device("test@example.test"),
      other = device("other@example.test");
    await login(a);
    await a("code", {}, 429);
    await a("login", { code: message.code }, 401);
    const person = {
      id: "person-1",
      name: "测试",
      rows: Array.from({ length: 5 }, () => ({ basis: "测试" })),
    };
    const write = (client, kind, id, body, rev = 0, status = 200) =>
      client("write", { kind, items: [{ id, body, rev }] }, status);
    await write(a, "person", person.id, person);
    assert.equal((await a("me")).hasBook, false);
    await write(a, "library", "interactive-editions-v1", {
      title: "读本",
      owner: "test@example.test",
      editions: [{ title: "示例" }],
    });
    for (const kind of ["ai", "record", "library"])
      await write(a, kind, "report-1", {
        title: "样本",
        text: "测试正文",
        data: { relation: "恋爱" },
      });
    clock += 61000;
    await login(b);
    assert.equal((await b("me")).hasBook, true);
    assert.deepEqual(
      (await b("read", { kind: "library", id: "interactive-editions-v1" })).body
        .editions,
      [{ title: "示例" }],
    );
    assert.deepEqual((await b("list", { kind: "person" }))[0].body, person);
    for (const kind of ["ai", "record", "library"])
      assert.equal(
        (await b("read", { kind, id: "report-1" })).body.text,
        "测试正文",
      );
    await write(b, "person", person.id, { ...person, name: "已更改" }, 1);
    await write(a, "person", person.id, person, 1, 409);
    assert.equal((await a("list", { kind: "person" }))[0].body.name, "已更改");
    await login(other);
    assert.equal((await other("me")).hasBook, false);
    await other(
      "read",
      { kind: "library", id: "interactive-editions-v1" },
      404,
    );
    await b("delete", {
      kind: "library",
      id: "interactive-editions-v1",
      rev: 1,
    });
    assert.equal((await a("me")).hasBook, false);
    assert.equal((await other("list", { kind: "person" })).length, 0);
    await other("read", { kind: "record", id: "report-1" }, 404);
    await other("list", { kind: "person", account: "test@example.test" }, 401);
    const params = {
      apiKey: "unit-test-key",
      provider: "openai",
      model: "example",
      input: "测试资料",
    };
    assert.match((await b("ai", params)).answer, /示例结果/);
    assert.equal(called.url, "https://api.openai.com/v1/chat/completions");
    assert.equal(called.body.messages[1].content, params.input);
    await b("ai", { ...params, provider: "custom" }, 400);
    for (let stage = 0; stage < 3; stage++) {
      await b("ai", { ...params, stage, relation: "领导" });
      assert.equal(
        called.body.messages[0].content,
        require("./pair-ai").plan("领导")[stage].prompt,
      );
    }
    await b("ai", { ...params, stage: 3, relation: "领导" }, 400);
    await b("ai", { ...params, stage: 0, relation: "未知" }, 400);
    await b("delete", { kind: "person", id: person.id, rev: 2 });
    assert.equal((await a("list", { kind: "person" })).length, 0);
    await b("logout");
    await b("list", { kind: "person" }, 401);
    const later = device("late@example.test");
    await later("code");
    clock += 601000;
    await later("login", { code: message.code }, 401);
    clock += 8 * 86400000;
    await a("list", { kind: "person" }, 401);
  } finally {
    await new Promise((r) => server.close(r));
  }
  assert(!fs.readFileSync(file).includes("unit-test-key"));
  console.log(
    "Email flow with fake mailer, separate clients, account scope, profile revisions, histories, AI request with stub, logout and expiry passed",
  );
}
test()
  .finally(() => fs.rmSync(dir, { recursive: true, force: true }))
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  });
{
  const { sender } = require("./mailer.cjs");
  assert.equal(
    sender({ QQ_MAIL_USER: "example@qq.com", GMAIL_APP_PASSWORD: "unrelated" }),
    null,
  );
  assert.equal(
    sender({ GMAIL_USER: "example@qq.com", GMAIL_APP_PASSWORD: "example" }),
    null,
  );
  assert.equal(
    sender({ QQ_MAIL_USER: "example@qq.com", QQ_MAIL_AUTH_CODE: "test-only" })
      .host,
    "smtp.qq.com",
  );
  assert.equal(
    sender({ GMAIL_USER: "example@gmail.com", GMAIL_APP_PASSWORD: "test-only" })
      .host,
    "smtp.gmail.com",
  );
  const { fromAccount } = require("./edition-check");
  const record = structuredClone(require("./personal-demo.json"));
  record.demo = false;
  const account = "owner@example.test",
    backup = { owner: account, editions: [{ title: "示例", record }] };
  assert.throws(() => fromAccount(backup, "other@example.test"));
  assert.throws(() =>
    fromAccount(
      { ...backup, editions: [{ ...backup.editions[0], apiKey: "test-only" }] },
      account,
    ),
  );
  assert.equal(fromAccount(backup, account).length, 1);
}
