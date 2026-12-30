// Only the approved graphics and style rules are shared with the offline mockup.
// Authentication, the roster and reports are provided by the live workspace.
module.exports = function floating({
  ws,
  go,
  notify,
  pick,
  save,
  choices,
  readTarget,
}) {
  const { media, css } = DB.floating;
  const host = document.createElement("div");
  host.id = "floatingHome";
  document.querySelector("main").prepend(host);
  const root = host.attachShadow({ mode: "open" });
  const sheet = document.createElement("style");
  sheet.textContent = css;
  const app = document.createElement("div");
  root.append(sheet, app);
  const $ = (q) => root.querySelector(q),
    I = (k) => media.ico[k] || "",
    safe = (s) =>
      String(s).replace(/[&<>"']/g, (x) => "&#" + x.charCodeAt(0) + ";");
  const names = ["选择人物"],
    person = 0;
  const subjects = ["西方星盘", "八字命盘", "紫微斗数", "MBTI", "盖洛普优势"],
    marks = ["Orbit", "Compass", "Sparkles", "Shapes", "Gem"],
    verbs = ["个人解析", "双人合盘", "有事想问"];
  const profileGroups = [
    "全部",
    "自己",
    "伴侣",
    "朋友",
    "同事",
    "家人",
    "其他",
  ];
  const card = (n, id) =>
    `<div class="miniCard">${fig(media.deepCards[n], id)}</div>`;
  let signed = !!ws.user,
    scene = !signed && ws.available ? "login" : "home",
    phone = false,
    first = false,
    editing = -1;
  let email = "",
    retry = 0,
    clockId,
    formState,
    subject = null,
    lock = false,
    previewCode = "",
    lastEmail = "";
  const B = (...args) => btn(...args);
  function exitControl() {
    return B(
      "logout",
      I("LogOut") + "<span>退出</span>",
      "signout",
      "退出登录",
    );
  }

  const btn = (a, b, cls = "", label = "") =>
    `<button type="button" data-a="${a}" class="${cls}" ${label ? 'aria-label="' + label + '"' : ""}>${b}</button>`;
  const fig = (svg, id) =>
    svg.replaceAll('id="', 'id="' + id).replaceAll("url(#", "url(#" + id);
  const av = (n) =>
    `<i class="av n${n}">${safe(Array.from(names[n]).pop() || "")}</i>`;
  function board(t, guest = false) {
    const deep = t === "light",
      e = false,
      tag = (v, n) => fig(v, "a" + t + n + "-"),
      who = names[person];
    let mast = guest
      ? gateHeader()
      : btn(
          "go:home",
          `<img src="${media.logo}" alt=""><b>兔不乖 · 知间<small>ZHIJIAN</small></b>`,
          "brand",
        ) +
        `<nav>${["工作台", "人物档案", "双人合盘", "问知", "知识卡"].map((v, i) => btn("go:" + ["home", "people", "pair", "ask", "library"][i], (e && !i ? I("House") : "") + v, ["people", "pair", "ask", "library"].indexOf(scene) + 1 === i ? "active" : "")).join("")}</nav>` +
        `<div class="user">${btn("go:search", I("Search"), "round", "搜索") + B("account", I("UserRound") + (signed ? "我的账号" : "登录"), "signout") + (signed ? exitControl() : "")}</div>`;
    const hero = guest
      ? gateTitle()
      : e
        ? btn(
            "pick:current",
            av(person) + `<b>${who}的星图</b>` + I("ChevronDown"),
            "name",
          ) +
          "<div>" +
          btn("go:people", I("ArrowLeftRight") + "切换人物", "key") +
          btn("go:add", I("Plus") + "添加", "key") +
          "</div>"
        : btn(
            "pick:current",
            av(person) + safe(who) + I("ChevronDown"),
            "pill",
          ) +
          "<b>今天想了解什么？</b>" +
          btn("go:people", "人物档案" + I("ArrowUpRight"), "textlink");
    if (t === "head") return mast;
    let entries = verbs
      .map((v, i) => {
        let desc = [
            "看性格、优势和人生方向",
            "看彼此的差异与相处方式",
            "理清眼前的一件事",
          ][i],
          a = (guest ? "tour:" : "go:") + ["read", "pair", "ask"][i];
        return `<div class="entry tone${i}">${btn(a, tag((deep ? media.deepCards : media.cards)[i], "c" + i), "card", v)}${btn(a, (e ? '<i class="badge">' + tag(media.jewels[i], "j" + i) + "</i>" : "") + `<b>${v}</b><small>${desc}</small><i class="arrow">${I("ArrowUpRight")}</i>`, "portal")}</div>`;
      })
      .join("");
    const book = btn(
      "reading",
      `<i class="progress">${I("BookOpen")}</i><span><small>工作台</small>${readTarget()[0]}</span>${I("ChevronRight")}`,
      "resume",
    );
    const rail = subjects
      .slice(0, 5)
      .map((v, i) =>
        btn("subject:" + i, "<i>" + I(marks[i]) + "</i>" + v, "sub s" + i),
      )
      .join("");
    return `<section class="space" data-version="${deep ? "微立体" : "原版"}"><div class="board gl ${deep ? "depth" : ""} ${phone ? "mobile" : ""}" data-theme="${t}"><div class="sky">${tag(media.gilt, "g") + (deep ? tag(media.pearls, "p") : "") + (e ? "" : tag(media.light, "l"))}</div><header>${mast}</header><div class="hero">${hero}</div><div class="dial">${tag(deep ? media.deepDial : media.dial, "d")}</div>${entries}${guest ? loginDock() : `<div class="dock"><div class="rail">${rail}</div>${book}</div>`}<div class="layer"></div></div></section>`;
  }
  function tick() {
    const b = $('[data-a="resend"]');
    if (!b) return;
    const left = Math.max(0, Math.ceil((retry - Date.now()) / 1000));
    b.disabled = left > 0;
    b.textContent = left ? left + " 秒后重新获取" : "重新获取验证码";
  }
  function authArt() {
    return `<div class="starpiece" aria-hidden="true"><div class="authdial">${fig(media.deepDial, "large")}</div>${[0, 1, 2].map((n) => card(n, "login" + n)).join("")}</div>`;
  }
  function wordmark() {
    return `<div class="brand"><img src="${media.logo}" alt="兔不乖弯月兔标志"><b>兔不乖 · 知间<small>ZHIJIAN</small></b></div>`;
  }
  function gateHeader() {
    const active =
      scene === "code" ? 1 : scene === "profile" ? 2 : scene === "more" ? 3 : 0;
    const steps =
      first || !signed
        ? ["邮箱登录", "验证码", "基本资料", "补充资料"]
        : ["基本资料", "补充资料"];
    const n = steps.length === 4 ? active : active - 2;
    return (
      wordmark() +
      `<nav class="progressNav" aria-label="当前步骤">${steps.map((label, i) => `<span class="${i === n ? "active" : i < n ? "paststep" : ""}" ${i === n ? 'aria-current="step"' : ""}>${I(i < n ? "Check" : ["Mail", "ShieldCheck", "UserRound", "Sparkles"][i + active - n])}${label}</span>`).join("")}</nav>` +
      (signed
        ? exitControl()
        : B("guest", "访客使用" + I("ArrowUpRight"), "sampleLink"))
    );
  }
  function gateTitle() {
    return `<h1>${scene === "code" ? "验证你的邮箱" : "欢迎来到知间"}</h1><p>${scene === "code" ? safe(email) : "用邮箱登录，建立你的个人档案。"}</p>`;
  }
  function loginDock() {
    const verify = scene === "code";
    return `<form id="auth" class="dock loginDock ${verify ? "keyin" : ""}" autocomplete="off">
 ${
   verify
     ? `<div class="demoOTP"><i class="sym">${I("Mail")}</i><span>${ws.preview ? "测试码 " + safe(previewCode) : "邮箱验证码"}</span></div>
 <label class="pin"><input name="pin" type="text" aria-label="六位数字验证码" inputmode="numeric" maxlength="6" autocomplete="one-time-code" pattern="[0-9]{6}" required><span aria-hidden="true">${"<i></i>".repeat(6)}</span></label>`
     : `<label class="emailBox"><i class="sym">${I("Mail")}</i><b>邮箱登录</b><input name="email" aria-label="邮箱地址" value="${safe(email)}" type="email" placeholder="输入邮箱地址" maxlength="250" required autocomplete="email"></label>`
 }
 ${gateButton(verify ? "验证并登录" : "获取验证码")}
 <div class="gateHint">${verify ? B("backEmail", "更换邮箱", "inline") + "<span>验证码 10 分钟有效</span>" + B("resend", "重新获取验证码", "inline") : I("ShieldCheck") + (ws.preview ? "仅限本机测试邮箱" : "首次验证后自动创建账号")}</div><div role="alert" class="issue"></div>
 </form>`;
  }
  function gateButton(text) {
    return `<button class="portal gateButton" type="submit"><b>${text}</b><i class="arrow">${I("ArrowUpRight")}</i></button>`;
  }
  function previewCard(s) {
    return `<div class="identity">
 <div class="glass passport">
 <div class="identityArt">${authArt()}</div>
 <div class="stamp">${fig(media.gem[0], "passportstar")}</div>
 <div class="av profileAv"></div><h2 id="liveName"></h2><small id="liveMeta"></small>
 <div id="summary"><div>${I("CalendarDays")}<span id="liveDate"></span></div><div>${I("Clock3")}<span id="liveTime"></span></div><div>${I("MapPin")}<span id="liveCity"></span></div></div>
 </div>
 <small class="previewNote">${I("ShieldCheck")}${signed ? "确认保存后同步至当前账号。" : "访客档案仅存于当前浏览器。"}</small>
 </div>`;
  }
  function liveSummary() {
    const s = formState;
    if (!s || !$("#liveName")) return;
    $(".profileAv").textContent = Array.from(s.name.trim()).pop() || "✧";
    $("#liveName").textContent = s.name.trim() || "人物预览";
    $("#liveMeta").textContent = [s.group, s.sex, s.mbti]
      .filter(Boolean)
      .join("　·　");
    $("#liveDate").textContent = s.date
      ? s.date.replaceAll("-", " / ")
      : "待填写生日";
    $("#liveTime").textContent = s.unknown
      ? "出生时间未知"
      : s.time || "待填写出生时间";
    $("#liveCity").textContent = s.city.trim() || "待填写出生地";
  }
  const selections = (values, v, empty = "") =>
    (empty ? ["", ...values] : values)
      .map(
        (x) =>
          `<option value="${x}" ${x === v ? "selected" : ""}>${x || empty}</option>`,
      )
      .join("");
  const MBTI = [
    "INTJ",
    "INTP",
    "ENTJ",
    "ENTP",
    "INFJ",
    "INFP",
    "ENFJ",
    "ENFP",
    "ISTJ",
    "ISFJ",
    "ESTJ",
    "ESFJ",
    "ISTP",
    "ISFP",
    "ESTP",
    "ESFP",
  ];
  function basicFields(s) {
    const now = new Date(),
      today = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 10);
    return `<div class="fieldgrid">
 <label class="inputLabel">昵称<input name="name" maxlength="6" placeholder="怎么称呼你" value="${safe(s.name)}" required></label>
 <label class="inputLabel">分组<select name="group" ${first ? "disabled" : ""}>${selections(profileGroups.slice(1), s.group)}</select></label>
 <fieldset class="sexline wide"><legend>性别 <small>必选</small></legend><div>${["女", "男", "其他"].map((k) => `<label><input type="radio" name="sex" value="${k}" ${s.sex === k ? "checked" : ""} required><span>${k}${I("Check")}</span></label>`).join("")}</div></fieldset>
 <label class="inputLabel">出生日期 <small>公历</small><input name="date" type="date" min="1901-01-01" max="${today}" value="${s.date}" required></label>
 <div class="inputLabel"><div class="clocklabel"><label for="birthtime">出生时间</label><label class="unknown"><input name="unknown" type="checkbox" ${s.unknown ? "checked" : ""}>时间未知</label></div><input id="birthtime" name="time" type="time" value="${s.unknown ? "" : s.time}" ${s.unknown ? "disabled" : "required"}></div>
 <label class="inputLabel wide">出生地<span class="boxinput">${I("MapPin")}<input name="city" maxlength="30" placeholder="省份与城市，如江苏苏州" value="${safe(s.city)}" required></span></label></div>`;
  }
  function moreFields(s) {
    return `<div class="morefields">
 ${s.choices.length > 1 ? '<label class="inputLabel">排盘规则<select name="plan" required><option value="">请选择换日及闰月规则</option>' + s.choices.map((x, i) => '<option value="' + i + '">' + safe(x.rule) + "</option>").join("") + "</select></label>" : ""}
 <label class="inputLabel">当前常住地<span class="boxinput">${I("MapPin")}<input name="now" maxlength="40" value="${safe(s.now)}" placeholder="可填多个城市"></span></label>
 <label class="inputLabel">MBTI<select name="mbti">${selections(MBTI, s.mbti, "暂时不填")}</select></label>
 <label class="inputLabel">盖洛普优势 <small>前五项</small><textarea rows="2" name="talents" maxlength="100" placeholder="按报告顺序填写，用顿号分隔">${safe(s.talents)}</textarea></label>
 <small>只填已有测评。西方星盘需另行导入。</small>
 </div>`;
  }
  function intake(more) {
    const title = first
      ? "建立我的档案"
      : editing < 0
        ? "添加人物"
        : "编辑人物档案";
    return `<div class="intake">
 <div class="intakeIntro">
 <div class="formheading"><h1>${title}</h1>${B("cancelEdit", first ? "稍后填写" : "取消", "inline cancelForm")}</div>
 <div class="littleStars">${fig(media.deepDial, "small")}${card(more ? 1 : 0, "ink")}</div>
 </div>
 ${previewCard(formState)}
 <form class="glass intakeform" id="intake" autocomplete="off">
 <div class="formheading"><h2><i class="sym">${I(more ? "Sparkles" : "UserRound")}</i>${more ? "生活与测评" : "个人信息"}</h2>${more ? "<small>以下内容均可选填</small>" : "<small>请按东八区标准时间填写</small>"}</div>
 ${more ? moreFields(formState) : basicFields(formState)}
 ${more ? '<label class="allow"><input type="checkbox" name="permit" required>确认是本人资料或已获对方同意，允许保存到' + (signed ? "当前账号" : "此浏览器") + "。</label>" : ""}
 <div role="alert" class="issue"></div>
 <div class="formbuttons">${more ? B("stepBack", I("ChevronLeft") + "上一步", "inline") : ""}${gateButton(more ? (first ? "进入工作台" : "保存档案") : "下一步")}</div>
 </form>
 <small class="mobileNotice">${signed ? "确认保存后同步至当前账号。" : "访客档案仅存于当前浏览器。"}</small>
 </div>`;
  }
  function updatePin() {
    const input = $("[name=pin]");
    if (!input) return;
    input.value = input.value.replace(/\D/g, "").slice(0, 6);
    root.querySelectorAll(".pin i").forEach((el, j) => {
      el.textContent = input.value[j] || "";
      el.classList.toggle("cursor", j === Math.min(input.value.length, 5));
    });
  }

  const lightMotion = matchMedia(
    "(hover:hover) and (prefers-reduced-motion:no-preference)",
  );
  root.addEventListener("pointermove", (e) => {
    if (!lightMotion.matches || e.pointerType !== "mouse") return;
    const card = e.target.closest(".depth .card");
    if (!card) return;
    const b = card.getBoundingClientRect(),
      x = (e.clientX - b.left) / b.width,
      y = (e.clientY - b.top) / b.height;
    card.style.setProperty("--x", 100 * x + "%");
    card.style.setProperty("--y", 100 * y + "%");
    card.style.setProperty("--rx", (0.5 - y) * 8 + "deg");
    card.style.setProperty("--ry", (x - 0.5) * 9 + "deg");
  });
  root.addEventListener("pointerout", (e) => {
    const card = e.target.closest(".depth .card");
    if (card && !card.contains(e.relatedTarget)) card.removeAttribute("style");
  });

  function fit() {
    const space = $(".space");
    if (!space) return;
    const w = phone ? 390 : 1360,
      h = phone ? 844 : 840,
      s = phone
        ? document.documentElement.clientWidth / w
        : Math.min(
            document.documentElement.clientWidth / w,
            Math.max(0.79, innerHeight / h),
          );
    space.style.width = w * s + "px";
    space.style.height = h * s + "px";
    space.firstChild.style.transform = "scale(" + s + ")";
  }
  function render() {
    clearInterval(clockId);
    phone = innerWidth <= 730;
    const guest = scene === "login" || scene === "code",
      form = scene === "profile" || scene === "more";
    host.classList.toggle("gate", scene !== "home");
    app.innerHTML = form
      ? `<div class="site board gl depth access adding"><div class="skies">${media.gilt + media.light}</div><header>${gateHeader()}</header><main>${intake(scene === "more")}</main></div>`
      : `<div class="site board gl depth page-home ${guest ? "access signin" : "tone0"}"><div class="skies">${media.gilt}</div>${phone ? "<header>" + (guest ? gateHeader() : board("head")) + "</header>" : ""}<main class="homewrap">${board("light", guest)}</main></div>`;
    if (!form) {
      if (phone) $(".homewrap header").remove();
      fit();
    }
    if (scene === "code") {
      tick();
      clockId = setInterval(tick, 1000);
      updatePin();
    }
    if (form) liveSummary();
  }
  function show(next) {
    if (next) scene = next;
    render();
    if (next) window.scrollTo(0, 0);
  }
  function select(p) {
    subject = p;
    names[0] = p?.name || "选择人物";
    if (scene === "home") render();
  }
  window.addEventListener("resize", () => {
    if (!host.offsetWidth) return;
    if (phone === (innerWidth <= 730)) fit();
    else {
      const pin = $("[name=pin]")?.value;
      render();
      if (pin && $("[name=pin]")) {
        $("[name=pin]").value = pin;
        updatePin();
      }
    }
  });
  function update(e) {
    const el = e.target;
    if (el.name === "pin") return updatePin();
    if (el.name === "email") {
      email = el.value;
      return;
    }
    if (!formState || !el.name) return;
    formState[el.name] = el.type === "checkbox" ? el.checked : el.value;
    if (el.name === "unknown") {
      const time = $("#birthtime");
      time.disabled = el.checked;
      time.required = !el.checked;
      time.value = el.checked ? "" : formState.time;
    }
    liveSummary();
  }
  root.addEventListener("input", update);
  root.addEventListener("change", update);
  async function run(fn) {
    if (lock) return;
    lock = true;
    if ($(".issue")) $(".issue").textContent = "";
    const button = $("[type=submit]");
    if (button) button.disabled = true;
    try {
      await fn();
    } catch (e) {
      if ($(".issue")) $(".issue").textContent = e.message;
      else notify(e.message);
    } finally {
      if (button) button.disabled = false;
      lock = false;
    }
  }
  async function request() {
    if (email !== lastEmail || Date.now() >= retry) {
      const result = await ws.requestCode(email);
      lastEmail = email;
      previewCode = ws.preview ? result.previewCode : "";
      retry = Date.now() + 60000;
    }
    show("code");
    $("[name=pin]").focus({ preventScroll: true });
  }
  root.addEventListener("submit", (e) => {
    e.preventDefault();
    run(async () => {
      const data = new FormData(e.target);
      if (scene === "login") {
        email = data.get("email").trim();
        return request();
      }
      if (scene === "code") {
        await ws.signIn(email, data.get("pin"));
        try {
          sessionStorage.setItem("zj-welcome", "1");
        } catch {}
        return location.reload();
      }
      const s = formState;
      if (scene === "profile") {
        if (!s.name.trim() || !s.city.trim() || !s.sex)
          throw Error("请填写昵称、性别和出生地。");
        s.choices = choices(s);
        return show("more");
      }
      if (scene === "more" && data.has("permit")) {
        const p = await save(s, data.get("plan"));
        if (!p) return;
        formState = null;
        first = false;
        select(p);
        show("home");
        go("home");
      }
    });
  });
  root.addEventListener("click", (e) => {
    const a = e.target.closest("[data-a]")?.dataset.a;
    if (!a || lock) return;
    const [action, k] = a.split(":");
    run(async () => {
      switch (action) {
        case "guest":
        case "cancelEdit":
          formState = null;
          first = false;
          return show("home");
        case "stepBack":
          return show("profile");
        case "resend":
          return request();
        case "backEmail":
          return show("login");
        case "logout":
          return ws.logout();
        case "account":
          return signed ? go("account") : show("login");
        case "pick":
          return pick(select);
        case "reading":
          return go(readTarget()[1]);
        case "subject":
          return go("liveIndex-" + (Number(k) + 1));
        case "tour":
          show("home");
        case "go":
          if (k === "pair")
            return go(subject ? "pairwith-" + subject.id : "duo");
          if (k === "read")
            return go(
              subject
                ? "use-" + subject.id
                : DB.editions?.length
                  ? "myReading"
                  : "person",
            );
          return go(
            { search: "find", add: "addnew", library: "resetCards" }[k] || k,
          );
      }
    });
  });
  document.body.classList.add("floatingReady");
  return {
    show() {
      show();
    },
    refresh(list) {
      if (subject) select(list.find((x) => x.id === subject.id));
      else if (list.length === 1 && !list[0].other) select(list[0]);
    },
    add(initial = false) {
      first = initial;
      formState = {
        name: "",
        group: first ? "自己" : "其他",
        sex: "",
        date: "",
        time: "",
        city: "",
        unknown: false,
        now: "",
        talents: "",
        mbti: "",
      };
      show("profile");
    },
  };
};
