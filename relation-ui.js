const { icon } = require("./art");
const {
  kinds,
  scene,
  reverse,
} = require("./astro-dialogue/scripts/relations.cjs");
const { guides } = require("./astro-dialogue/scripts/role-guides.cjs");
const map = require("./pair-map");
const score = require("./pair-score");
const vault = require("./profiles");
const genderField = require("./gender-field");
const esc = (x) =>
  String(x ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const namesOf = (x) => x.map((p, i) => p?.name || "人物 " + (i ? "B" : "A"));
const roles = (key) => kinds[key]?.slice(3, 5) || ["人物 A", "人物 B"];
function pairRecord(profiles, relation, consent) {
  if (
    !consent ||
    !Object.hasOwn(kinds, relation) ||
    profiles.length !== 2 ||
    profiles.some((p) => !p?.id) ||
    profiles[0].id === profiles[1].id
  )
    throw Error("请核对两份不同档案、关系和双方许可。");
  const [a] = profiles;
  return {
    mode: "ask",
    v2: true,
    finished: true,
    joined: true,
    joint_consent: true,
    people: profiles.map(vault.toPerson),
    relation,
    scene: scene(relation),
    name: a.name,
    question:
      namesOf(profiles).join(" × ") +
      " · " +
      kinds[relation][0] +
      " · " +
      kinds[relation][1],
    habits: a.habits.slice(),
    context: "",
  };
}
function hint(key, n) {
  if (!key) return "选择 B 和 A 的关系";
  return kinds[key][6]
    ? n[0] + "（" + roles(key)[0] + "） → " + n[1] + "（" + roles(key)[1] + "）"
    : n.join(" 与 ") + " · " + kinds[key][0];
}
// Describe what changes in the report before the user commits to a role.
const perspectives = {
  恋爱: "看看彼此怎样表达在意、回应分歧，以及对承诺的期待。",
  领导: "看下属怎样确认优先级、争取支持，领导怎样把要求讲清楚。",
  同事: "梳理分工、交接和贡献归属，减少重复劳动。",
  父母: "从子女的角度看，怎样回应关心，同时保留自己的决定权。",
  下属: "看领导怎样授权和反馈，让下属知道哪些事可以自己决定。",
  子女: "从家长的角度看，怎样倾听孩子、约定规则和放手。",
  朋友: "看看两人期待的联系频率，以及怎样开口求助和拒绝。",
  家庭: "梳理家人之间的责任、照护分工和彼此的界限。",
  职场: "聚焦合作条件、交付标准和临时变更时的沟通。",
};
function preview(key, n) {
  if (!key) return "选好关系后，这里会显示本次解读的重点。";
  return (
    "<b>" +
    esc(hint(key, n)) +
    "</b><span>" +
    esc(perspectives[key]) +
    "</span>"
  );
}
function choices(name, sel) {
  return Object.entries(kinds)
    .map(
      ([k, [label, sub, , , , glyph]]) =>
        `<label><input type="radio" name="${name}" value="${k}" ${sel === k ? "checked" : ""}><i>${icon(glyph, 19)}</i><span><strong>${label}</strong><small>${sub}</small></span></label>`,
    )
    .join("");
}
function names(n, key, attr, canPick = true) {
  const role = roles(key);
  const person = (i) =>
    `<button type="button" class="rdPerson rdP${i}" ${attr}="${i}" ${canPick ? "" : "disabled"}><span class="rdInitial">${esc(Array.from(n[i].replace(/^示例·/, ""))[0])}</span><span><small>${i ? "B" : "A"}　${role[i]}</small><b>${esc(n[i])}</b></span>${canPick ? "<em>换人⌄</em>" : ""}</button>`;
  return (
    person(0) +
    `<button class="rdSwitch" type="button" ${attr}="swap" title="交换人物与视角" aria-label="交换人物与视角"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8h17l-4-4M21 16H4l4 4"/></svg></button>` +
    person(1)
  );
}
// Build a fresh record only after confirmation. Never reuse the previous pair's notes.
function edit({ d, profiles, kit, first, demo, submit, add }) {
  const base = d.people.map((p, i) =>
    vault.normalize({
      ...p.bio,
      name: p.bio?.name || "人物 " + (i ? "B" : "A"),
      sky: p.sky,
      rows: p.rows,
    }),
  );
  const all = new Map([...base, ...profiles].map((p) => [p.id, p]));
  let selected = base.slice(),
    rel = d.relation;
  function quick(i) {
    dialog.innerHTML = `<div class="rdBar"><h2>临时添加人物 ${i ? "B" : "A"}</h2><button type="button" id="rdBack" class="btn">返回选择</button></div>
   <p>仅用于本次合盘，不加入人物库。习惯不确定时留空。</p>
   <label class="field">称呼<input id="tempName" maxlength="40" placeholder="输入昵称"></label>
   ${genderField.field("tempGender")}
   ${[
     ["做事开头", "先列计划", "边做边调整", "先和人讨论"],
     ["有分歧时", "直接说想法", "先听对方说", "想好再回复"],
     ["恢复精力", "独处一会儿", "有人陪我聊", "换个环境走走"],
   ]
     .map(
       ([k, ...a]) =>
         `<label class="field">${k}<select class="tempHabit"><option value="-1">还不清楚</option>${a.map((v, j) => '<option value="' + j + '">' + v + "</option>").join("")}</select></label>`,
     )
     .join("")}
   <p class="muted">请先取得对方同意。如需排盘，可以从人物库添加完整档案。</p>
   <button type="button" id="rdUseTemp" class="btn main" disabled>选入合盘</button>`;
    el("#rdBack").onclick = draw;
    const input = el("#tempName"),
      b = el("#rdUseTemp");
    const gender = el("#tempGender");
    input.oninput = gender.onchange = () =>
      (b.disabled = !input.value.trim() || !genderField.read(gender));
    input.focus();
    b.onclick = () => {
      const profile = vault.create({
        gender: genderField.read(gender, true),
        name: input.value,
        other: true,
        habits: [...dialog.querySelectorAll(".tempHabit")].map((x) =>
          Number(x.value),
        ),
        rows: Array.from({ length: 5 }, () => ({ basis: "" })),
      });
      selected[i] = profile;
      all.set(profile.id, profile);
      rel = "";
      draw();
    };
  }

  const dialog = document.body.appendChild(document.createElement("dialog"));
  dialog.className = "rdDialog";
  dialog.setAttribute("aria-label", "更换人物或关系");
  const el = (s) => dialog.querySelector(s);
  dialog.onclose = () => dialog.remove();
  function draw() {
    dialog.innerHTML = `<div class="rdBar"><h2>更换人物或关系</h2><button type="button" class="crumb" aria-label="关闭" data-e="cancel">${icon("close")}</button></div>
   <div class="rdNames">${names(namesOf(selected), rel, "data-e", !demo)}</div>
   <h3>${esc(selected[1].name)} 是 ${esc(selected[0].name)} 的谁？</h3><div class="rdRelations">${choices("rdPick", rel)}</div>
   <div class="rdTip" role="status"><div class="pairFocus">${preview(rel, namesOf(selected))}</div>${demo ? "示例只使用虚构人物，可交换视角或切换关系。" : "新组合不沿用本次经历和评分。已保存的记录不变。"}</div>
   <div class="rdBar">${demo ? "" : '<label class="consent"><input id="rdAllow" type="checkbox">双方同意本次合盘</label>'}<div class="actions"><button type="button" class="btn" data-e="cancel">取消</button><button type="button" class="btn main" data-e="apply" disabled>重新分析</button></div></div>`;
    sync();
  }
  function sync() {
    const changed =
      d.relation !== rel || selected.some((p, i) => p !== base[i]);
    el('[data-e="apply"]').disabled =
      !changed || !rel || (!demo && !el("#rdAllow").checked);
  }
  function pick(i) {
    const items = Array.from(all.values())
      .filter((p) => !selected.some((s) => s.id === p.id))
      .map((p) => ({
        id: p.id,
        name: p.name,
        icon: "person",
        sub:
          [p.gender, p.group, p.city, p.birthday].filter(Boolean).join(" · ") ||
          "人物档案",
      }));
    items.push(
      { id: "temp+", icon: "addnew", name: "临时添加", sub: "仅用于本次合盘" },
      {
        id: "+",
        icon: "addnew",
        name: "添加人物",
        sub: "去人物库创建完整档案",
      },
    );
    kit.palette(
      items,
      "换下 " + selected[i].name + " · 搜索其他人物",
      false,
      (k) => {
        if (k === "temp+") return quick(i);
        if (k === "+") {
          dialog.close();
          return add(i, selected);
        }
        selected[i] = all.get(k);
        rel = "";
        draw();
      },
    );
  }
  function swap() {
    const finish = kit.exchange(el(".rdNames"), ".rdPerson");
    selected.reverse();
    rel = reverse(rel) || "";
    draw();
    finish(el(".rdNames"));
    el(".rdSwitch").focus({ preventScroll: true });
  }
  dialog.onchange = (e) => {
    if (e.target.name === "rdPick") {
      rel = e.target.value;
      if (!demo) el("#rdAllow").checked = false;
      el(".rdNames").innerHTML = names(namesOf(selected), rel, "data-e", !demo);
      el(".pairFocus").innerHTML = preview(rel, namesOf(selected));
    }
    sync();
  };
  dialog.onclick = async (e) => {
    const b = e.target.closest("[data-e]");
    if (!b) return;
    const k = b.dataset.e;
    if (k === "cancel") dialog.close();
    else if (k === "swap") swap();
    else if (k === "apply") {
      if (b.disabled) return;
      const next = pairRecord(selected, rel, demo || el("#rdAllow").checked);
      if (demo) next.demo = true;
      b.disabled = true;
      try {
        if (await submit(next)) dialog.close();
      } finally {
        if (dialog.open) sync();
      }
    } else if (!demo) pick(+k);
  };
  draw();
  dialog.showModal();
  if (first === "swap") swap();
  else if (!demo && ["0", "1"].includes(first)) pick(+first);
}
function constellation(n) {
  let lines = "",
    dots = "";
  for (let side of [0, 1]) {
    const mid = side ? 191 : 95;
    const color = side ? "#8d74c9" : "#de7090";
    for (let i = 0; i < 5; i++)
      lines += `<ellipse cx="${mid}" cy="85" rx="${59 + i * 4}" ry="${43 + i * 5}" fill="none" stroke="${color}" opacity="${0.45 - i * 0.06}" transform="rotate(${side ? 27 : -27} ${mid} 85)"/>`;
    for (let i = 0; i < 7; i++) {
      const th = ((i + 0.32) * Math.PI * 2) / 7;
      dots += `<circle cx="${mid + Math.cos(th) * 67}" cy="${85 + Math.sin(th) * 60}" r="${i % 3 === 0 ? 3 : 1.7}" fill="${color}"/>`;
    }
    dots += `<circle cx="${mid}" cy="85" r="36" stroke="#fff" stroke-width="2" fill="url(#rd${side})"/><text x="${mid}" y="93" font-size="24" font-weight="600" text-anchor="middle" fill="${side ? "#684795" : "#9a355a"}">${esc(Array.from(n[side].replace(/^示例·/, ""))[0])}</text>`;
  }
  return `<svg aria-hidden="true" class="rdArt" viewBox="0 0 286 170"><defs><radialGradient id="rd0" cx=".3" cy=".2" r=".85"><stop stop-color="#fff"/><stop offset="1" stop-color="#fab9ce"/></radialGradient><radialGradient id="rd1" cx=".3" cy=".2" r=".85"><stop stop-color="#fff"/><stop offset="1" stop-color="#d6c6fa"/></radialGradient></defs>${lines}${dots}<path d="M143 71Q144 83 155 85Q144 87 143 99Q141 87 131 85Q142 83 143 71" fill="#ac658b"/></svg>`;
}
function mount({ main, d, demo, study, r, kit, sections, editPair, onScore }) {
  const n = r.names,
    key = r.relation;
  const m = map.model(d.people, n),
    g = guides[key];
  const source = main.querySelector(".duet");
  const tools = main.querySelector(".bar.tools"),
    actions = tools.querySelector(".actions");
  const menu = document.createElement("details");
  menu.className = "rdMenu";
  menu.innerHTML = "<summary>报告工具 ⌄</summary><div></div>";
  const box = menu.lastElementChild;
  box.append(
    actions,
    ...main.querySelectorAll(
      '.relationActions:not([hidden]) button:not([data-do="duo"])',
    ),
  );
  tools.append(menu);
  const cards = study?.focus || map.cardsFor(r, m);
  const selected = study?.people.map((p) => p.bio.name) || n;
  const title = study?.title || g?.title || "靠近彼此，也留出各自的节奏";
  const lead =
    study?.lead ||
    g?.lead ||
    "先看彼此怎么回应邀请、表达亲近，再看遇到分歧时，双方能否把承诺落到行动上。";
  const contrasts = study
    ? []
    : r.rows.filter((row) => ["不同", "相似"].includes(row[3]));
  const displayName = ["领导", "下属"].includes(key)
    ? "上下级"
    : ["父母", "子女"].includes(key)
      ? "亲子"
      : kinds[key][0];
  const seen = roles(key);
  const changeText = kinds[key][6] ? seen.join(" → ") : kinds[key][0];
  const compareBar = contrasts.length
    ? `<div class="rdFactors"><div><small>已填写的习惯</small><b>A · ${esc(n[0])}</b><b>B · ${esc(n[1])}</b></div>${contrasts.map(([key, a, b, s]) => `<div><span>${key}</span><em>${a}</em><em>${b}</em></div>`).join("")}</div>`
    : "";

  menu.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      menu.open = false;
      menu.querySelector("summary").focus();
    }
  });
  menu.addEventListener("click", (e) => {
    if (e.target.closest("button")) menu.open = false;
  });
  const shell = document.createElement("div");
  shell.className = "rdBoard";
  shell.innerHTML = `<div class="rdSelector"><div class="rdNames">${names(n, key, "data-edit", !demo)}</div><button type="button" class="rdRel" data-edit="role">${icon(kinds[key][5])}<span>${changeText}</span>⌄</button></div>
 <div id="rdTabs"></div>
 <div class="rdView" data-page="0"><div class="rdHero"><div><small>${demo ? "虚构示例　·　" : ""}${displayName}合盘　/　${cards.length} 个相处场景</small><h1>${esc(title)}</h1><p>${esc(lead)}</p></div>${constellation(n)}</div>${compareBar}
 <div class="rdGrid"><div class="rdFocus"><h2>${study ? "最值得留意的差异" : "从这些场景看分歧"}</h2><div class="rdLinks"></div></div>
 <div class="rdRail"><button data-pane="2">${icon("grid", 21)}<strong>相处评分</strong><span class="rdScoreHint"></span><i>查看评分　→</i></button>
 <button data-do="multiAI">${icon("spark", 21)}<strong>多视角 AI 分析</strong><span>双方独立解读，再交叉审议。需自备密钥。</span><i>查看分析方案　→</i></button></div></div>
 <p class="rdFoot">${esc(study?.limit || "以下对白为假设场景。习惯以双方填写的资料为准，星盘等传统解读不用于评分。")}</p><div class="rdOriginal"></div></div>
 <div class="rdView" data-page="1" hidden>${map.lens({ labels: selected }, cards)}</div>
 <div class="rdView" data-page="2" hidden>${score.render(d)}<div class="rdScoreActions">点击「保存记录」保留本次评分与双方资料。<button class="btn sm" data-do="save">保存记录</button></div></div>
 <div class="rdView" data-page="3" hidden><div class="rdEvidence"></div></div>`;
  const links =
    study?.overview?.map(([tag, label, contrast, step]) => [
      cards.findIndex((c) => c.tag === tag),
      label,
      contrast,
      step,
    ]) ||
    cards.flatMap((c, i) => [
      [i, c.tag, c.title, c.personal ? c.text : c.words?.[0] || c.text],
    ]);
  shell.querySelector(".rdLinks").innerHTML = links
    .map(
      ([i, label, contrast, step], j) =>
        `<button data-readcase="${i}"><small>${String(j + 1).padStart(2, "0")}</small><span><b>${esc(label)}　·　${esc(contrast)}</b><em>${esc(step)}</em></span>${icon("diag", 16)}</button>`,
    )
    .join("");
  if (study) {
    const refs = shell.querySelector(".rdEvidence");
    const fig = source.querySelector(".duFigure");
    if (fig) {
      const holder = document.createElement("div");
      holder.className = "rdWheel";
      holder.innerHTML =
        "<div><h2>双方七曜分布</h2><p>每圈的数字表示落在该星座的星体数量。外圈和内圈按下方姓名标注。继续往下可查看全天复核、八字和紫微。</p></div>";
      holder.append(fig);
      refs.append(holder);
    }
    source
      .querySelectorAll(":scope > .duHead,:scope > .duCompare,:scope > .duLens")
      .forEach((el) => el.remove());
    refs.append(source);
    const more = document.createElement("details");
    more.className = "panel";
    more.innerHTML = "<summary>补充记录与原始输入</summary>";
    more.append(sections[0], sections.at(-1));
    shell.querySelector(".rdOriginal").append(more);
  } else {
    shell.querySelector(".rdOriginal").append(sections[0]);
    const ev = shell.querySelector(".rdEvidence");
    ev.innerHTML = '<div id="pairTabs"></div>';
    sections.slice(1).forEach((el) => ev.append(el));
  }
  main.replaceChildren(tools, shell);
  if (!study) {
    const all = sections.slice(1);
    const pick = (i) => all.forEach((el, j) => (el.hidden = j !== i));
    const labels = all.map((el) =>
      el.id === "synGraph"
        ? "西方比较盘"
        : el
            .querySelector("h2")
            ?.textContent.split(" · ")[0]
            .replace("两人各自的五套资料", "五体系对照") || "其他",
    );
    kit.panels(shell.querySelector("#pairTabs"), labels, 0, pick);
    pick(0);
  }
  const panels = shell.querySelectorAll(".rdView"),
    tabHost = shell.querySelector("#rdTabs");
  const pick = (i) => {
    const pinned = tabHost.getBoundingClientRect().top <= 1;
    panels.forEach((p, j) => (p.hidden = j !== i));
    if (i === 2) shell.querySelector(".psCard").open = true;
    if (pinned) shell.scrollIntoView({ block: "start", behavior: "instant" });
  };
  kit.panels(
    tabHost,
    ["关系概览", "相处解法", "相处评分", study ? "完整报告" : "排盘与依据"],
    0,
    pick,
  );
  const go = (i) => {
    tabHost.querySelectorAll("[role=tab]")[i]?.focus({ preventScroll: true });
    shell.scrollIntoView({ block: "start", behavior: "instant" });
  };
  const view = shell.querySelector('[data-page="1"]');
  map.bind(view);
  const topics = [...view.querySelectorAll(".duChoices button")];
  if (topics.length) {
    const pager = document.createElement("div");
    pager.className = "casePager";
    pager.setAttribute("role", "group");
    pager.setAttribute("aria-label", "切换相处场景");
    view.querySelector(".duLens").append(pager);
    const mark = (i) => {
      const last = i === topics.length - 1;
      pager.innerHTML = `<button data-shift="-1">${icon("back", 16)}${i ? esc(cards[i - 1].tag) : "概览"}</button>
      <small aria-live="polite">${i + 1} / ${topics.length}</small>
      <button data-shift="1">${last ? "相处评分" : esc(cards[i + 1].tag)}${icon("arrow", 16)}</button>`;
      pager
        .querySelector("button")
        .setAttribute(
          "aria-label",
          i ? "上一篇 · " + cards[i - 1].tag : "回到关系概览",
        );
      pager.lastElementChild.setAttribute(
        "aria-label",
        last ? "查看相处评分" : "下一篇 · " + cards[i + 1].tag,
      );
    };
    topics.forEach((b, i) => b.addEventListener("click", () => mark(i)));
    mark(0);
    pager.onclick = (e) => {
      const target = e.target.closest("[data-shift]");
      if (!target) return;
      const i =
        topics.findIndex((b) => b.getAttribute("aria-pressed") === "true") +
        Number(target.dataset.shift);
      if (i < 0 || i >= topics.length) return go(i < 0 ? 0 : 2);
      topics[i].click();
      topics[i].focus({ preventScroll: true });
      view.scrollIntoView({ block: "start", behavior: "instant" });
    };
  }
  shell.onclick = (e) => {
    menu.open = false;
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.edit !== undefined) editPair(b.dataset.edit);
    if (b.dataset.pane) go(+b.dataset.pane);
    if (b.dataset.readcase !== undefined) {
      go(1);
      view
        .querySelectorAll(".duChoices button")
        [Number(b.dataset.readcase)]?.click();
    }
  };
  function reflect() {
    const target = shell.querySelector(".rdScoreHint");
    target.textContent =
      shell.querySelector(".psStatus")?.textContent ||
      "从最近两次相处看双方的感受。";
  }
  score.bind(shell, d, (value) => {
    onScore(value);
    reflect();
  });
  reflect();
}
module.exports = {
  mount,
  edit,
  pairRecord,
  choices,
  preview,
  roles,
  perspectives,
  hint,
  scene,
  reverse,
  kinds,
};
