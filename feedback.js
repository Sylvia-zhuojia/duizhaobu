// Feedback belongs to a single open record. Keep original claims separate from display text.
const { markdown } = require("./astro-dialogue/scripts/reading.cjs");
const votes = ["符合", "部分符合", "不符合"];
function revise(o, feedback = []) {
  const a = o.reading;
  if (!a.sources || a.urgent) return o;
  const before = markdown(a);
  const claims = [];
  function add(section, z, anchor) {
    const { label, body, source } = z;
    if (!body || source === "资料不足") return;
    const key = JSON.stringify([section, label, body, source || ""]);
    const saved =
      Array.isArray(feedback) &&
      feedback.find(
        (f) =>
          f?.key === key &&
          votes.includes(f.vote) &&
          typeof f.note === "string",
      );
    const note = saved ? saved.note.trim().slice(0, 600) : "";
    const vote = saved ? saved.vote : "";
    claims.push({ section, label, body, key, anchor, vote, note });
    if (!vote) return;
    if (vote === "符合") {
      if (note) z.body += "　补充记录：" + note;
      z.source = [source, "已标记符合"].filter(Boolean).join(" · ");
    } else {
      z.revised = true;
      z.label =
        vote === "部分符合"
          ? "仅在部分情况下适用"
          : note
            ? "按反馈修正的解读"
            : "这条推测已撤回";
      z.body =
        note ||
        (vote === "不符合"
          ? "已根据反馈撤回，不再用这条推测描述你。"
          : "原解读只在部分情况下成立，暂不推广到其他场景。");
      z.source = "读者反馈 · " + vote;
    }
  }
  const cover = { label: a.title, body: a.lead, source: a.origin };
  add("开篇", cover, a.comparison?.customIntro ? ".folioCover" : ".cxIntro");
  Object.assign(a, {
    title: cover.label,
    lead: cover.body,
    origin: cover.source,
  });
  a.chapters.forEach((c, i) => {
    if (!i) a.notes.forEach((z, j) => add(c.title, z, "#read-0-" + j));
    c.body.forEach((z, j) =>
      add(
        c.title,
        z,
        i && !j
          ? `#chapter-${i}`
          : `#read-${i}-${i ? j - 1 : j + a.notes.length}`,
      ),
    );
  });
  a.advice.forEach((z, j) => add("建议", z, "#read-actions-" + j));
  for (const sec of a.atlas?.sections || []) {
    for (const z of [sec.summary, ...sec.entries])
      add(
        sec.title + (z.tag ? " · " + z.tag : ""),
        z,
        "#atlas-" + sec.key + "-" + z.id,
      );
  }
  const blocked = new Set();
  for (const sec of a.atlas?.sections || []) {
    for (const z of sec.entries)
      if (z.revised) blocked.add("atlas-" + sec.key + "-" + z.id);
    sec.deep = (sec.deep || []).filter((z) =>
      z.refs.every((ref) => !blocked.has("atlas-" + sec.key + "-" + ref)),
    );
    for (const z of sec.deep)
      add(sec.title + " · 组合深读", z, "#atlas-" + sec.key + "-" + z.id);
  }
  if (a.comparison) {
    const v = a.comparison;
    if (!v.customIntro) {
      v.intro = a.title;
      v.overview = a.lead;
    }
    for (const z of v.rows) {
      for (const [k, m] of z.more.entries())
        add("交叉验证 · " + z.title, m, "#" + z.id + "-more-" + k);
      if (z.evidence.some((e) => e.targets?.some((t) => blocked.has(t)))) {
        Object.assign(z, {
          label: "本章的综合推测已撤回",
          body: "所引用的解读已修改。原始盘面仍可查阅，恢复对应原文后可重新对照。",
          evidence: [],
          revised: true,
        });
      } else add("交叉验证 · " + z.title, z, "#" + z.id);
    }
    if (v.customIntro) {
      const intro = { label: v.intro, body: v.overview, source: v.scope };
      add("交叉验证 · 总览", intro, ".cxIntro");
      v.intro = intro.label;
      v.overview = intro.body;
    }
    if (
      (blocked.size || v.rows.some((t) => t.revised) || cover.revised) &&
      v.customIntro
    ) {
      v.intro = "已按反馈调整相关解读";
      v.overview = "请以修订后的章节为准，原始盘面仍可查阅。";
    }
  }
  o.markdown = o.markdown.replace(before, () => markdown(a));
  o.claims = claims;
  return o;
}
function savedClaims(o) {
  return (o.claims || [])
    .filter((c) => c.vote)
    .map(({ key, vote, note }) => ({ key, vote, note }));
}
function renderReview(claims, esc) {
  if (!claims.length) return "";
  return `<form id="review" class="folioBody">
 <small>读后反馈 · 可选</small><h2>这份解读符合你的实际情况吗？</h2>
 <label for="claim">选择一条解读</label>
 <select id="claim">${claims.map((c, i) => `<option value="${i}">${c.vote ? "✓ " : ""}${esc(c.section)} · ${esc(c.label)}</option>`).join("")}</select>
 <details><summary>查看原文</summary><p id="original"></p></details>
 <div class="reviewVotes">${votes.map((v) => `<label><input type="radio" name="vote" value="${v}" required><span>${v}</span></label>`).join("")}</div>
 <label for="amend">实际情况或适用范围（选填）</label>
 <textarea id="amend" maxlength="600" rows="3" placeholder="例如，我在工作中会先想清楚再开口，和朋友聊天时才会边说边想。"></textarea>
 <small>部分符合或不符合时，你写的内容会替换所选段落。留空可撤回推测。仅影响本次记录，重新打开前请先保存记录。</small>
 <div class="actions"><button class="btn main" type="submit">更新解读</button><button class="btn soft" type="button" id="revert">恢复原文</button><button class="btn" type="button" data-do="save">保存记录</button></div>
 </form>`;
}
function bindReview(o, apply) {
  const form = document.getElementById("review");
  if (!form) return;
  const { claim, vote, amend, revert } = form.elements;
  function load() {
    const c = o.claims[+claim.value];
    form.querySelector("#original").textContent = c.body;
    for (const radio of vote) radio.checked = c.vote === radio.value;
    amend.value = c.note;
    revert.hidden = !c.vote;
  }
  claim.onchange = load;
  load();
  function update(reset) {
    const c = o.claims[+claim.value];
    const keep = savedClaims(o).filter((t) => t.key !== c.key);
    if (!reset)
      keep.push({ key: c.key, vote: vote.value, note: amend.value.trim() });
    apply(keep, c, reset);
  }
  form.onsubmit = (e) => {
    e.preventDefault();
    update(false);
  };
  revert.onclick = () => update(true);
}
module.exports = { revise, savedClaims, renderReview, bindReview };
