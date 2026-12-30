const { archiveId, fromAccount } = require("./edition-check");
const models = require("./models");
const { icon } = require("./art");
const vault = require("./profiles");
const hosted = ["https:", "http:"].includes(location.protocol);
let me = { email: "" },
  revs = new Map(),
  prefs = {},
  activeSave = new WeakMap();
const $ = (id) => document.getElementById(id);
const esc = (x) =>
  String(x ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
let closeLogin;
const dialog = document.body.appendChild(document.createElement("dialog"));
dialog.id = "workspace";
dialog.onclose = () => {
  closeLogin?.();
  closeLogin = undefined;
  dialog.replaceChildren();
  dialog.className = "";
};
function panel(title, html, wide = false) {
  closeLogin?.();
  closeLogin = undefined;
  dialog.className = wide ? "wsWide" : "";
  dialog.innerHTML = `<div class="bar"><h2>${esc(title)}</h2><button class="crumb" id="wsClose" aria-label="关闭">关闭 ×</button></div>${html}<div id="wsInfo" role="status"></div>`;
  $("wsClose").onclick = () => dialog.close();
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
const info = (m) => {
  if ($("wsInfo")) $("wsInfo").textContent = m;
};
function button(id, fn) {
  const b = $(id);
  b.onclick = async (e) => {
    e.preventDefault();
    b.disabled = true;
    info("");
    try {
      await fn();
    } catch (e) {
      info(e.message);
    } finally {
      b.disabled = false;
    }
  };
}
async function api(name, body = {}) {
  const r = await fetch("/api/" + name, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-DZ": "1" },
    body: JSON.stringify({ ...body, account: me.email }),
    redirect: "error",
  });
  if (!r.headers.get("content-type")?.includes("application/json"))
    throw Error("当前站点未运行账号服务。");
  const v = await r.json();
  if (!r.ok) throw Error(v.error || "请求失败");
  return v;
}
async function migrate(backup) {
  if (!me.email || me.preview)
    throw Error("请先在正式账号版登录所属邮箱。演示版不能接收私人合集。");
  if (backup.owner !== me.email)
    throw Error("这份备份与当前邮箱不一致，请切换账号。");
  if (!Array.isArray(backup.people) || !Array.isArray(backup.reports))
    throw Error("备份格式有误");
  const people = backup.people.map(vault.normalize);
  const reports = backup.reports.map((x) => {
    if (typeof x.title !== "string" || typeof x.text !== "string")
      throw Error("报告格式有误");
    return { id: x.id, body: { title: x.title, text: x.text } };
  });
  if (backup.editions) {
    const editions = fromAccount(backup, me.email);
    reports.push({
      id: archiveId,
      body: {
        owner: me.email,
        editions,
        title: "我的完整分析 · 交互读本",
        text: "包含个人星盘、时辰对照和已授权合盘。在首页点「我的完整分析」或从「之间」选取人物。删除本读本不会删除已另存的人物和报告正文。",
      },
    });
  }
  if (
    !confirm(
      "确认将 " +
        people.length +
        " 份人物档案、" +
        backup.reports.length +
        " 份报告" +
        (backup.editions ? "和 1 套交互读本（含出生资料与解读）" : "") +
        "同步到 " +
        me.email +
        "？请确认已取得授权。已有编号将跳过。",
    )
  )
    return;
  let added = 0;
  for (const [kind, entries] of [
    ["person", people.map((body) => ({ id: body.id, body }))],
    ["library", reports],
  ]) {
    const ids = new Set((await api("list", { kind })).map((x) => x.id));
    const items = entries
      .filter((x) => !ids.has(x.id))
      .map((x) => ({ ...x, rev: 0 }));
    if (items.length) {
      await api("write", { kind, items });
      added += items.length;
    }
  }
  if (backup.editions) await restoreEditions();
  return "新增 " + added + " 份资料。人物见人物库，报告见我的账号。";
}
async function restoreEditions() {
  if (!me.email || me.preview) return;
  const row = await api("read", { kind: "library", id: archiveId });
  DB.editions = fromAccount(row.body, me.email);
}
async function init() {
  if (!hosted) return;
  try {
    me = await api("me");
  } catch {
    me = { email: "", offline: true };
    return;
  }
  if (!me.email) return;
  if (me.hasBook)
    try {
      await restoreEditions();
    } catch {
      me.bookError = true;
    }
  document.body.classList.add("hasAccount");
  $("keepPermit").nextSibling.textContent =
    "这是我的资料，或已获本人同意保存到当前邮箱账号。";
  $("storedInfo").nextElementSibling.textContent =
    "将档案和备注保存到当前邮箱账号。请确认已取得服务器保存许可。";
  document.querySelector("footer").textContent = me.preview
    ? "本机演示 · 仅使用虚构数据"
    : "账号同步已开启 · API 密钥不会写入账号";
  vault.connect({
    async list() {
      const rows = await api("list", { kind: "person" });
      return rows.map((x) => {
        revs.set(x.id, x.rev);
        return x.body;
      });
    },
    async write(values) {
      const saved = await api("write", {
        kind: "person",
        items: values.map((body) => ({
          id: body.id,
          rev: revs.get(body.id) || 0,
          body,
        })),
      });
      for (const r of saved) revs.set(r.id, r.rev);
    },
    async remove(id) {
      await api("delete", { kind: "person", id, rev: revs.get(id) });
      revs.delete(id);
    },
  });
}
function login() {
  if (!hosted && DB.accountUrl?.startsWith("https://")) {
    panel(
      "兔不乖·知间 · 邮箱登录",
      `<p>这是本机私人版。打开在线工作台，用同一个邮箱登录，就能在其他电脑查看已同步的资料。</p><a class="btn main" href="${esc(DB.accountUrl)}" target="_blank" rel="noreferrer">打开在线工作台 ↗</a><p>本机资料不会自动上传。首次同步请在登录后选择「我的账号」，导入迁移包。</p>`,
    );
    return;
  }
  if (!hosted || me.offline) {
    panel(
      "兔不乖·知间 · 邮箱登录",
      `<p>当前打开的是离线版。使用运行中的账号版工作台，即可登录、保存人物和同步报告。</p><a class="btn main" href="http://127.0.0.1:4318/" target="_blank" rel="noreferrer">打开本机账号版 ↗</a><p>换电脑时请使用同一个服务器网址。本机服务需要先启动。离线文件中的私人资料不会自动上传。</p>`,
    );
    return;
  }
  if (!me.enabled) {
    panel(
      "邮箱登录暂未开放",
      "<p>当前站点还没有完成发信配置。你可以继续以访客身份分析，资料保存在本机。</p>",
    );
    return;
  }
  panel("兔不乖·知间", '<div id="wsLoginMount"></div>');
  closeLogin = require("./kit/Login.tsx").renderLogin($("wsLoginMount"), {
    preview: !!me.preview,
    send: (email) => api("code", { email }),
    verify: async (email, code) => {
      await api("login", { email, code });
      location.reload();
    },
  });
}
const rich = (s) =>
  String(s)
    .split(/\n/)
    .map((l) =>
      /^#{1,4}\s/.test(l)
        ? "<h3>" + esc(l.replace(/^#+\s*/, "")) + "</h3>"
        : l.trim()
          ? "<p>" +
            esc(l).replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>") +
            "</p>"
          : "",
    )
    .join("");
function read(body, open, back) {
  panel(
    body.title,
    `<div class="actions"><button id="wsReturn" class="btn soft sm">返回记录</button>${body.data ? '<button class="btn sm" id="wsEdit">在工作台打开</button>' : ""}<button class="btn sm" id="wsText">下载正文</button></div><div class="wsArticle">${rich(body.text)}</div>`,
    true,
  );
  button("wsReturn", back);
  if (body.data)
    button("wsEdit", async () => {
      dialog.close();
      await open(body.data);
    });
  button("wsText", () => saveText(body.text));
}
function saveText(text) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([text], { type: "text/markdown;charset=utf-8" }),
  );
  a.download = "兔不乖·知间报告.md";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
}
function account(open, navigate, filters = { query: "", kind: "all" }) {
  if (!me.email) return login();
  const refresh = () => account(open, navigate, filters);
  panel(
    "我的账号",
    `<div class="wsUser"><b>${esc(me.email)}</b><small>${me.preview ? "本机演示空间 · 仅限虚构数据" : "账号同步 · 人物库与分析记录"}</small></div>
 <div class="bar"><h3>我的报告 <small id="wsCount" role="status"></small></h3><button class="link" id="wsRefresh">${icon("rotate", 15)}刷新</button></div>
 <div class="wsFilters" hidden><label>${icon("search", 17)}<input id="wsQuery" type="search" placeholder="按标题或人物名查找" aria-label="搜索报告标题"></label><select id="wsKind" aria-label="报告类型"><option value="all">全部类型</option><option value="record">分析记录</option><option value="ai">AI 解读</option><option value="library">导入报告</option><option value="book">交互读本</option></select></div>
 <div id="wsList">正在读取…</div><p id="wsNone" hidden>没找到匹配的报告。<button class="link" id="wsReset">清除筛选</button></p>
 <div class="actions">
 <button class="btn soft sm" id="wsPackage">导入迁移包或人物备份</button>
 <button class="btn soft sm" id="wsGuests">导入浏览器人物</button>
 <button class="btn soft sm" id="wsImport">导入文本报告</button>
 <input type="file" id="wsUpload" hidden accept=".md,.txt" multiple>
 <button class="btn sm" id="wsLogout">退出登录</button></div>
 <p>${me.preview ? "演示账号不能导入私人迁移包。" : "迁移包和人物备份请选择 JSON 文件。换电脑时用同一邮箱登录即可，无需重复导入。"}文本报告支持 Markdown 和 TXT。删除人物时，已保存的报告会保留。</p>`,
    true,
  );
  if (me.bookError) info("交互读本未载入，刷新页面可重试。普通档案仍可使用。");
  button("wsRefresh", refresh);
  $("wsPackage").hidden = !!me.preview;
  button("wsPackage", () => {
    dialog.close();
    return navigate("open");
  });
  button("wsLogout", async () => {
    await api("logout");
    location.reload();
  });
  $("wsGuests").hidden = !!me.preview;
  button("wsGuests", async () => {
    const guest = await vault.localPeople();
    const rows = guest.length
      ? vault.restore(
          { format: "duizhaobu-people-1", items: guest },
          await vault.list(),
        )
      : [];
    if (!rows.length)
      return info(
        "当前浏览器没有待导入的人物。离线版资料请先从知库备份，再用顶部「导入」。",
      );
    if (
      !confirm(
        "将以下 " +
          rows.length +
          " 人的档案（含备注）复制到 " +
          me.email +
          "？\n" +
          rows
            .slice(0, 15)
            .map((r) => r.name)
            .join("、") +
          (rows.length > 15 ? "…" : "") +
          "\n请确认已获得相关人员的云端存储许可。本机原件会保留。",
      )
    )
      return;
    await vault.write(rows);
    info("已导入 " + rows.length + " 份档案，可在知库查看。");
  });
  button("wsImport", () => $("wsUpload").click());
  $("wsUpload").onchange = async (e) => {
    try {
      const files = [...e.target.files];
      if (
        !files.length ||
        !confirm("确认有权将这些报告保存到此邮箱账户，并已获得涉及人员的许可？")
      )
        return;
      const items = await Promise.all(
        files.map(async (f) => {
          if (!/\.(md|txt)$/i.test(f.name) || f.size > 1500000)
            throw Error("仅可上传 1.5 MB 以内的文本报告。");
          return {
            id: vault.uid(),
            rev: 0,
            body: { title: f.name, text: await f.text() },
          };
        }),
      );
      await api("write", { kind: "library", items });
      refresh();
    } catch (e) {
      info(e.message);
    }
  };
  const target = $("wsList");
  Promise.all(
    ["record", "ai", "library"].map(async (kind) =>
      (await api("list", { kind })).map((x) => ({ ...x, kind })),
    ),
  )
    .then((rows) => {
      if (!target.isConnected) return;
      const all = rows.flat().sort((a, b) => b.updated - a.updated);
      const category = (r) =>
        r.kind === "library" && r.id === archiveId ? "book" : r.kind;
      const types = {
        book: ["交互读本", "book"],
        record: ["分析记录", "compass"],
        ai: ["AI 解读", "spark"],
        library: ["导入报告", "file"],
      };
      target.innerHTML =
        all
          .map((r, i) => {
            const key = category(r),
              [label, glyph] = types[key];
            const date = new Date(r.updated).toLocaleDateString("zh-CN", {
              year: "numeric",
              month: "short",
              day: "numeric",
            });
            return `<div class="reportRow report-${key}"><button id="wsRead${i}"><span class="reportGlyph">${icon(glyph, 20)}</span><span><b>${esc(r.title)}</b><small>${label} · ${date}</small></span>${icon("diag", 15)}</button><button class="crumb" title="删除这份报告" aria-label="删除报告 ${esc(r.title)}" id="wsRemove${i}">删除</button></div>`;
          })
          .join("") || "<p>还没有保存的报告。完成分析后可在这里继续查看。</p>";
      const query = $("wsQuery"),
        kind = $("wsKind");
      query.closest(".wsFilters").hidden = !all.length;
      query.value = filters.query;
      kind.value = filters.kind;
      function applyFilters() {
        filters.query = query.value;
        filters.kind = kind.value;
        const term = filters.query.trim().toLowerCase();
        let count = 0;
        all.forEach((r, i) => {
          const show =
            (filters.kind === "all" || category(r) === filters.kind) &&
            String(r.title).toLowerCase().includes(term);
          target.children[i].hidden = !show;
          if (show) count++;
        });
        $("wsCount").textContent =
          count === all.length
            ? count + " 份"
            : count + " / " + all.length + " 份";
        $("wsNone").hidden = count > 0 || !all.length;
      }
      query.oninput = kind.onchange = applyFilters;
      $("wsReset").onclick = () => {
        kind.value = "all";
        query.value = "";
        applyFilters();
        query.focus();
      };
      applyFilters();
      all.forEach(({ id, kind, rev }, i) => {
        button("wsRead" + i, async () => {
          if (kind === "library" && id === archiveId) {
            await restoreEditions();
            dialog.close();
            return navigate("myReading");
          }
          const row = await api("read", { kind, id });
          if (kind === "record" && row.body.data)
            activeSave.set(row.body.data, {
              id,
              rev: row.rev,
              task: Promise.resolve(),
              justOpened: row.body.data.finished === true,
            });
          read(row.body, open, refresh);
        });
        button("wsRemove" + i, async () => {
          if (confirm("删除这份账号报告？")) {
            await api("delete", { id, kind, rev });
            if (kind === "library" && id === archiveId) {
              delete DB.editions;
              location.reload();
              return;
            }
            refresh();
          }
        });
      });
    })
    .catch((e) => (target.textContent = e.message));
}
function title(d) {
  return (
    (d.joined
      ? d.people.map((p) => p.bio?.name || "匿名").join(" × ") +
        " · " +
        d.relation
      : d.mode === "person"
        ? d.name || "个人分析"
        : d.question) || "分析记录"
  ).slice(0, 88);
}
async function save(d, text) {
  if (!me.email) return;
  const json = JSON.stringify(d);
  let state = activeSave.get(d);
  if (!state) {
    state = { id: vault.uid(), rev: 0, task: Promise.resolve() };
    activeSave.set(d, state);
  }
  if (state.justOpened) {
    state.justOpened = false;
    if (!d.other && !d.joined && d.finished) {
      state.json = json;
      return;
    }
  }
  const body = { title: title(d), text, data: JSON.parse(json) };
  state.task = state.task
    .catch(() => {})
    .then(async () => {
      if (state.json === json) return;
      const [saved] = await api("write", {
        kind: "record",
        items: [{ id: state.id, rev: state.rev, body }],
      });
      state.rev = saved.rev;
      state.json = json;
    });
  return state.task;
}
function ai(d, materials, multi = false) {
  const team = require("./pair-ai");
  const stages = d.joined && d.joint_consent ? team.plan(d.relation) : null;
  const stagesUI = stages
    ? `<label>分析方式<select id="wsMode"><option value="solo">单次分析 · 1 次请求</option><option value="team">多视角协作 · 3 次请求</option></select></label><div id="wsTeam" hidden><strong>双方视角 → 交叉审议</strong><p>同一模型分别从 A 和 B 的角度分析。前两次并行发送下方资料，第三次把相同资料和两份简报一起交给模型，只展示最终报告。服务商可能按三次请求计费。</p>${stages.map((v) => "<details><summary>" + esc(v.name) + " · 查看要求</summary><p>" + esc(v.prompt) + "</p></details>").join("")}</div>`
    : "";

  const option = Object.entries(models.catalog)
    .map(([key, [label]]) => `<option value="${key}">${label}</option>`)
    .join("");
  panel(
    "用自己的 AI 深读",
    `<p>只发送下方可编辑的资料和分析要求。人名、生日或经历可能出现在自由文本中，请先核对。费用由所选模型服务商收取。</p>
 <div class="cols"><label>模型服务<select id="wsProvider">${option}<option value="custom">自定义 · OpenAI 兼容</option></select></label><label>模型名称<input id="wsModel" autocomplete="off"></label></div>
 <label id="wsEndpointLabel">接口地址<input id="wsEndpoint" placeholder="https://…/v1/chat/completions"></label>
 <label>API Key<input type="password" id="wsKey" autocomplete="off" placeholder="仅本次调用，不保存密钥"></label>
 <p id="wsDest"></p>
 ${stagesUI}<details id="wsSingle"><summary>查看分析要求</summary><p>${esc(models.prompt)}</p></details>
 <label>发送资料预览<textarea id="wsPayload" rows="7" spellcheck="false"></textarea></label>
 <label class="consent"><input type="checkbox" id="wsConsent">已核对内容，并获得涉及人员同意发送给所选服务</label>
 <div class="actions"><button id="wsRun" class="btn main">生成 AI 报告</button><button id="wsCancel" class="btn" hidden>停止</button></div><div id="wsOutput"></div>`,
    true,
  );
  const provider = $("wsProvider"),
    model = $("wsModel"),
    key = $("wsKey"),
    payload = $("wsPayload"),
    endpoint = $("wsEndpoint"),
    allow = $("wsConsent"),
    dest = $("wsDest"),
    out = $("wsOutput");
  payload.value = JSON.stringify(materials, null, 2);
  provider.value = prefs.provider || "openai";
  const update = () => {
    const c = models.catalog[provider.value];
    $("wsEndpointLabel").hidden = !!c;
    model.value =
      provider.value === prefs.provider ? prefs.model : c?.[1] || "";
    key.value = "";
    allow.checked = false;
    dest.textContent =
      (c && me.email
        ? "由本站转发至 " +
          new URL(c[2]).host +
          "。密钥仅用于本次请求，不写入数据库。"
        : "浏览器直接发送，目标接口需允许跨域。自定义接口必须是你信任的 HTTPS 地址。") +
      (me.email ? " 成功后将报告存入当前账号。" : " 生成后可在此阅读并下载。");
  };
  const mode = $("wsMode");
  if (mode) {
    mode.value = multi ? "team" : "solo";
    mode.onchange = () => {
      const useTeam = mode.value === "team";
      $("wsTeam").hidden = !useTeam;
      $("wsSingle").hidden = useTeam;
      $("wsRun").textContent = useTeam ? "开始协作 · 3 次请求" : "生成 AI 报告";
      allow.checked = false;
    };
    mode.onchange();
  }
  provider.onchange = update;
  update();
  for (const field of [payload, endpoint, model])
    field.oninput = () => (allow.checked = false);
  let ctrl;
  dialog.addEventListener("close", () => ctrl?.abort(), { once: true });
  $("wsCancel").onclick = () => ctrl?.abort();
  button("wsRun", async () => {
    const choice = provider.value,
      apiKey = key.value.trim(),
      input = payload.value.trim(),
      name = model.value.trim();
    if (!apiKey || !name || !input)
      throw Error("请填写模型名称、API Key 和分析资料。");
    if (!allow.checked) throw Error("请先确认发送范围。");
    let custom;
    if (choice === "custom") {
      const url = new URL(endpoint.value.trim());
      if (
        url.protocol !== "https:" ||
        url.username ||
        url.password ||
        url.search ||
        url.hash
      )
        throw Error("请输入不含密钥和参数的 HTTPS 兼容接口。");
      if (url.pathname.endsWith("/v1") || url.pathname.endsWith("/v1/"))
        url.pathname = url.pathname.replace(/\/$/, "") + "/chat/completions";
      if (!url.pathname.endsWith("/chat/completions"))
        throw Error("地址需以 /v1 或 /chat/completions 结尾。");
      custom = url.href;
    }
    prefs = { provider: choice, model: name };
    key.value = "";
    allow.checked = false;
    ctrl = new AbortController();
    const cancel = $("wsCancel");
    cancel.hidden = false;
    out.textContent = "正在生成报告…";
    const useTeam = mode?.value === "team";
    const fields = [
      provider,
      model,
      mode,
      endpoint,
      key,
      payload,
      allow,
    ].filter(Boolean);
    fields.forEach((el) => (el.disabled = true));
    const timeout = setTimeout(() => ctrl.abort(), useTeam ? 250000 : 125000);
    try {
      const ask = async (input, instruction) => {
        let answer;
        if (me.email && !custom) {
          const r = await fetch("/api/ai", {
            method: "POST",
            headers: { "Content-Type": "application/json", "X-DZ": "1" },
            signal: ctrl.signal,
            redirect: "error",
            body: JSON.stringify({
              account: me.email,
              model: name,
              input,
              provider: choice,
              ...(instruction
                ? {
                    stage: stages.findIndex((x) => x.prompt === instruction),
                    relation: d.relation,
                  }
                : {}),
              apiKey,
            }),
          });
          const data = await r.json();
          if (!r.ok) throw Error(data.error || "AI 请求失败");
          answer = data.answer;
        } else {
          const { url, options } = models.request(
            choice,
            name,
            apiKey,
            input,
            custom,
            instruction,
          );
          const r = await fetch(url, { ...options, signal: ctrl.signal });
          if (!r.ok)
            throw Error(
              "服务商返回 " + r.status + "，请核实模型名称、密钥和额度。",
            );
          answer = models.answer(await r.json());
        }
        if (!answer) throw Error("没有收到可显示的文字。");
        return answer.replaceAll(apiKey, "[已移除密钥]");
      };
      const answer = useTeam
        ? await team.run({
            relation: d.relation,
            input,
            ask,
            signal: ctrl.signal,
            progress: (msg) => {
              out.textContent = msg;
            },
          })
        : await ask(input);
      if (!out.isConnected || ctrl.signal.aborted) return;
      const result = {
        title: title(d) + (useTeam ? " · 三方协作" : "") + " · " + name,
        text: answer.replaceAll(apiKey, "[已移除密钥]"),
      };
      out.innerHTML =
        '<div class="bar"><h3>AI 解读</h3><button class="link" id="wsDownload">下载报告</button></div><div class="wsArticle">' +
        rich(result.text) +
        "</div>";
      button("wsDownload", () => saveText(result.text));
      out.scrollIntoView({ block: "start" });
      if (me.email)
        try {
          await api("write", {
            kind: "ai",
            items: [{ id: vault.uid(), rev: 0, body: result }],
          });
          info("已保存到我的报告。");
        } catch (e) {
          info("报告已生成，账号保存失败。请先下载。");
        }
    } catch (e) {
      out.textContent = ctrl.signal.aborted
        ? "已停止等待，请求可能仍会计费。"
        : e instanceof TypeError
          ? "连接失败，请核对网络、服务地址和跨域设置。"
          : e.message;
    } finally {
      clearTimeout(timeout);
      ctrl.abort();
      fields.forEach((el) => (el.disabled = false));
      cancel.hidden = true;
    }
  });
}
module.exports = {
  get available() {
    return hosted && me.enabled && !me.offline;
  },
  requestCode: (email) => api("code", { email }),
  signIn: (email, code) => api("login", { email, code }),
  async logout() {
    await api("logout");
    location.reload();
  },
  revision: (id) => revs.get(id) || 0,
  migrate,
  init,
  account,
  save,
  ai,
  get user() {
    return me.email;
  },
  get preview() {
    return me.preview;
  },
};
