// Read directly from the report so corrections and partial charts stay in sync.
// The exported HTML and modified clicks retain their normal fragment links.
const { icon } = require("./art");

const motionAllowed = () =>
  !document.documentElement.hasAttribute("data-keyboard") &&
  !matchMedia("(prefers-reduced-motion: reduce)").matches;
// Only the header tracks downward drags. The text remains vertically scrollable.
function sheetGestures(pane, modal, body, turn, close) {
  let drag;
  pane.addEventListener("pointerdown", (e) => {
    if (
      !modal.open ||
      !e.isPrimary ||
      e.button !== 0 ||
      e.target.closest("button")
    )
      return;
    const header = e.target.closest(".pointBar");
    if (
      !header &&
      (!e.target.closest(".pointBody") || e.pointerType === "mouse")
    )
      return;
    if (!header && (e.clientX < 22 || innerWidth - e.clientX < 22)) return;
    drag = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      t: e.timeStamp,
      vertical: !!header,
      el: header ? modal : body,
      moved: false,
    };
  });
  pane.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const x = e.clientX - drag.x,
      y = e.clientY - drag.y;
    const along = drag.vertical ? y : x,
      across = drag.vertical ? x : y;
    if (!drag.moved) {
      if (Math.hypot(x, y) < 9) return;
      if (
        Math.abs(along) < Math.abs(across) * 1.3 ||
        (drag.vertical && y < 0)
      ) {
        drag = null;
        return;
      }
      pane.setPointerCapture(e.pointerId);
      drag.moved = true;
    }
    if (motionAllowed())
      drag.el.style.transform = drag.vertical
        ? "translateY(" + Math.max(0, y) + "px)"
        : "translateX(" + Math.max(-52, Math.min(52, x * 0.42)) + "px)";
  });
  function release(e) {
    // A touch transfers its implicit capture from the text to the panel.
    if (e.type === "lostpointercapture" && e.target !== pane) return;
    if (!drag || e.pointerId !== drag.id) return;
    const { el, vertical, x, y, t, moved } = drag;
    drag = null;
    if (!moved) return;
    const back = el.style.transform;
    el.style.removeProperty("transform");
    const delta = vertical ? e.clientY - y : e.clientX - x;
    const distance = vertical ? delta : Math.abs(delta);
    if (
      e.type === "pointerup" &&
      (distance > (vertical ? 84 : 60) ||
        (distance > 28 && distance / Math.max(1, e.timeStamp - t) > 0.45))
    ) {
      if (vertical) return close();
      turn(delta < 0 ? 1 : -1);
    } else if (back && motionAllowed() && modal.open) {
      el.animate([{ transform: back }, { transform: "none" }], {
        duration: 160,
        easing: "cubic-bezier(.2,.78,.24,1)",
      });
    }
  }
  for (const name of ["pointerup", "pointercancel", "lostpointercapture"])
    pane.addEventListener(name, release);
  modal.addEventListener("close", () => {
    drag = null;
    body.style.removeProperty("transform");
    modal.style.removeProperty("transform");
  });
}

function bindAtlas(root) {
  for (const atlas of root.querySelectorAll(".atlas")) {
    const intro = atlas.querySelector(".atlasIntro");
    const figure = intro?.querySelector("figure");
    if (!figure) continue;
    const links = Array.from(
      atlas.querySelectorAll("figure a[href], .atlasPoints a[href]"),
    );
    const idFor = (link) => link.getAttribute("href").slice(1);
    const ids = new Set(links.map(idFor));
    const entries = Array.from(atlas.querySelectorAll(".atlasEntry")).filter(
      (el) => ids.has(el.id),
    );
    if (!entries.length) continue;

    const summary = intro.firstElementChild;
    const pane = document.createElement("div");
    pane.setAttribute("role", "region");
    pane.className = "pointReading";
    pane.hidden = true;
    pane.setAttribute("aria-label", "图上解读");
    pane.innerHTML = `<div class="pointBar"><b>${icon("spark", 16)}图上解读</b>
      <button type="button" data-action="close">回总览 ${icon("close", 15)}</button></div>
      <div class="pointBody" aria-live="polite" aria-atomic="true">
        <div class="pointTag"></div><h3></h3><p></p>
      </div>
      <div class="pointFooter">
        <button type="button" data-action="prev" aria-label="上一项">${icon("back")}</button>
        <output></output>
        <button type="button" data-action="next" aria-label="下一项">${icon("arrow")}</button>
        <button type="button" data-action="locate">定位原文 ${icon("diag", 15)}</button>
      </div><small class="swipeTip">左右滑动切换 · 下拉顶部收起</small>`;
    const modal = document.createElement("dialog");
    modal.className = "pointSheet";
    modal.setAttribute("aria-label", "图上解读");
    const tip = document.createElement("div");
    tip.className = "pointTip";
    tip.innerHTML = icon("spark", 14);
    const targetName = figure.querySelector(".atlasWheel")
      ? "星体或宫位"
      : figure.querySelector(".ziPlan")
        ? "宫位"
        : figure.querySelector(".pillarPlan")
          ? "四柱"
          : "图中项目";
    tip.append("点选" + targetName + "，原地看解读");
    figure.append(tip);
    intro.append(pane, modal);

    let current = -1,
      initiator;
    const buttons = pane.querySelectorAll("button");
    const body = pane.querySelector(".pointBody");
    const small = matchMedia("(max-width: 820px), (max-height: 560px)");
    function mark(id) {
      for (const link of links) {
        if (idFor(link) === id) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      }
      const wheel = figure.querySelector(".atlasWheel");
      if (!wheel) return;
      const planet = id?.match(/^atlas-west-p(\d+)$/)?.[1];
      for (const line of wheel.querySelectorAll("[data-points]")) {
        const related =
          planet != null && line.dataset.points.split(" ").includes(planet);
        line.classList.toggle("linePicked", related);
        line.classList.toggle("lineMuted", planet != null && !related);
      }
    }
    function show(index) {
      const newIndex = (index + entries.length) % entries.length;
      const entry = entries[newIndex];
      const [info, copy] = entry.children;
      const direction = index < current ? -1 : 1;
      current = newIndex;
      body.querySelector(".pointTag").textContent =
        info.querySelector("b").textContent +
        "　/　" +
        info.querySelector("small").textContent;
      body.querySelector("h3").textContent =
        copy.querySelector("h3").textContent;
      body.querySelector("p").textContent = copy.querySelector("p").textContent;
      pane.querySelector("output").textContent =
        String(current + 1).padStart(2, "0") +
        " / " +
        String(entries.length).padStart(2, "0");
      buttons[1].hidden = buttons[2].hidden = entries.length === 1;
      mark(entry.id);
      pane.hidden = false;
      if (small.matches || modal.open) {
        intro.classList.remove("readingPoint");
        summary.inert = false;
        if (!modal.open) {
          modal.append(pane);
          modal.showModal();
        }
        body.scrollTop = 0;
      } else {
        summary.inert = true;
        intro.classList.add("readingPoint");
        const gap = root.querySelector("#folioTabs")?.offsetHeight || 0;
        const rect = intro.getBoundingClientRect();
        if (rect.top < gap - 12 || rect.bottom > innerHeight + 16)
          window.scrollBy({ top: rect.top - gap - 12, behavior: "instant" });
      }
      body.getAnimations?.().forEach((animation) => animation.cancel());
      if (body.animate && motionAllowed())
        body.animate(
          [
            { opacity: 0.3, transform: "translateX(" + direction * 10 + "px)" },
            { opacity: 1, transform: "none" },
          ],
          { duration: 190, easing: "cubic-bezier(.18,.78,.25,1)" },
        );
    }
    function close(focus = true) {
      const wasOpen = current !== -1;
      if (modal.open) modal.close();
      if (modal.contains(pane)) intro.append(pane);
      pane.hidden = true;
      summary.inert = false;
      intro.classList.remove("readingPoint");
      mark(null);
      current = -1;
      if (wasOpen && focus) initiator?.focus({ preventScroll: true });
    }
    root.querySelector("#folioTabs")?.addEventListener("click", (e) => {
      if (current >= 0 && e.target.closest(".openChapters")) close(false);
    });
    function jump() {
      const entry = entries[current];
      if (!entry) return;
      close(false);
      entry.tabIndex = -1;
      entry.focus({ preventScroll: true });
      entry.scrollIntoView({ block: "center", behavior: "instant" });
      entry.classList.add("pointTarget");
      entry.addEventListener(
        "blur",
        () => entry.classList.remove("pointTarget"),
        { once: true },
      );
    }
    // A tablet can turn sideways while the in-place reader is visible.
    const resize = new ResizeObserver(() => {
      if (small.matches && intro.classList.contains("readingPoint"))
        close(false);
    });
    resize.observe(intro);
    sheetGestures(pane, modal, body, (step) => show(current + step), close);
    modal.oncancel = (e) => {
      e.preventDefault();
      close();
    };
    modal.onclick = (e) => {
      if (e.target === modal) close();
    };
    pane.onclick = (e) => {
      const action = e.target.closest("button")?.dataset.action;
      if (action === "close") close();
      else if (action === "prev") show(current - 1);
      else if (action === "next") show(current + 1);
      else if (action === "locate") jump();
    };
    atlas.addEventListener("keydown", (e) => {
      if (
        current < 0 ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        e.shiftKey ||
        e.defaultPrevented
      )
        return;
      if (e.key === "Escape") {
        e.preventDefault();
        close();
      } else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        show(current + (e.key === "ArrowLeft" ? -1 : 1));
      }
    });
    for (const link of links) {
      const index = entries.findIndex((entry) => entry.id === idFor(link));
      if (index < 0) continue;
      if (!link.hasAttribute("aria-label"))
        link.setAttribute(
          "aria-label",
          entries[index].querySelector("b").textContent + "，图上解读",
        );
      link.addEventListener("click", (e) => {
        if (e.button || e.altKey || e.shiftKey || e.ctrlKey || e.metaKey)
          return;
        e.preventDefault();
        initiator = link;
        show(index);
        if (e.detail === 0) buttons[0].focus({ preventScroll: true });
      });
    }
  }
}
module.exports = { bindAtlas };
