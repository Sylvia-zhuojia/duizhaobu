// Adapted from Kitroom Palette, Notice and Panels (see LICENSE).
import { useEffect, useRef, useState, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { Command } from "cmdk";
import { Toaster, toast } from "sonner";
import { Tabs, Popover } from "radix-ui";
import {
  LogOut,
  Search,
  ListTree,
  RefreshCw,
  Heart,
  Compass,
  BriefcaseBusiness,
  House,
  UserRound,
  UserRoundSearch,
  Orbit,
  ArrowUpRight,
  BookOpen,
  Sparkles,
  FilePlus2,
  FolderOpen,
  X,
  Plus,
  MessagesSquare,
  LayoutGrid,
  Users,
  LockKeyhole,
  ArrowRight,
  ChevronDown,
  PenLine,
  ArrowUp,
  Check,
  ChevronRight,
  FileText,
} from "lucide-react";
import { Bookplate } from "./Bookplates";
import { Firmament, Seal } from "./Firmament";
import { DropArea } from "./DropArea";
const roots = new Map<HTMLElement, Root>();
function mount(host: HTMLElement, body: ReactNode) {
  let root = roots.get(host);
  if (!root) {
    root = createRoot(host);
    roots.set(host, root);
  }
  root.render(body);
}
export function clear(host: HTMLElement) {
  for (const [el, root] of roots)
    if (host.contains(el)) {
      root.unmount();
      roots.delete(el);
    }
}
const icons = {
  home: LayoutGrid,
  people: Users,
  duo: Orbit,
  library: BookOpen,
  doc: FileText,
  open: FolderOpen,
  addnew: Plus,
  person: UserRound,
  other: UserRoundSearch,
  ask: MessagesSquare,
  find: Search,
};
type Key = keyof typeof icons;
type Action = {
  id: string;
  name: string;
  sub: string;
  icon: Key;
  extra?: string;
};
function Palette({
  actions,
  run,
  title,
  allowQuestion,
}: {
  actions: Action[];
  run: (id: string, q: string) => void;
  title: string;
  allowQuestion: boolean;
}) {
  const [search, query] = useState(""),
    q = search.trim().toLowerCase();
  const results = actions
    .filter((a) => [a.name, a.sub, a.extra].join(" ").toLowerCase().includes(q))
    .slice(0, 70);
  if (allowQuestion && q)
    results.push({
      id: "asktext",
      name: "提问 · " + search,
      sub: "写下问题",
      icon: "ask",
    });
  return (
    <Command className="kr-palette" label={title} loop shouldFilter={false}>
      <div>
        <Search size={18} />
        <Command.Input
          autoFocus
          value={search}
          onValueChange={query}
          placeholder={title}
        />
        <button aria-label="关闭" onClick={() => run("", "")}>
          <kbd>ESC</kbd>
        </button>
      </div>
      <Command.List>
        <Command.Empty>没有找到匹配的人物，试试其他昵称或分组。</Command.Empty>
        {results.map(({ id, name, sub, icon }) => {
          const Icon = icons[icon];
          return (
            <Command.Item key={id} value={id} onSelect={() => run(id, search)}>
              <Icon size={17} />
              <b>{name}</b>
              <span>{sub}</span>
            </Command.Item>
          );
        })}
      </Command.List>
    </Command>
  );
}
export function palette(
  actions: Action[],
  title: string,
  allowQuestion: boolean,
  choose: (id: string, q: string) => void,
) {
  const host = document.getElementById("palette") as HTMLDialogElement;
  function run(key: string, q: string) {
    host.close();
    if (key) choose(key, q);
  }
  host.onclose = () => clear(host);
  host.showModal();
  mount(host, <Palette {...{ actions, run, title, allowQuestion }} />);
}
export function drop(onFile: (f: File) => void) {
  const host = document.getElementById("imports") as HTMLDialogElement;
  host.onclose = () => clear(host);
  host.showModal();
  mount(
    host,
    <>
      <div className="bar">
        <h2>导入本地文件</h2>
        <button aria-label="关闭" onClick={() => host.close()}>
          <X size={19} />
        </button>
      </div>
      <DropArea
        onFile={(file) => {
          host.close();
          onFile(file);
        }}
      />
      <small>综合盘文件请从人物资料里的「按出生时间排盘」导入。</small>
    </>,
  );
}
export function notify(text: string, undo?: () => void) {
  toast(text, {
    duration: undo ? 7500 : 3400,
    action: undo ? { label: "撤销", onClick: undo } : undefined,
  });
}
// An interrupted exchange starts from the current visual positions.
export function exchange(container: HTMLElement, selector: string) {
  const from = Array.from(container.querySelectorAll(selector), (el) =>
    el.getBoundingClientRect(),
  ).reverse();
  return (next: HTMLElement) => {
    if (!motionOK() || from.length !== 2) return;
    next.querySelectorAll<HTMLElement>(selector).forEach((el, i) => {
      const box = el.getBoundingClientRect();
      const dx = from[i].left - box.left;
      if (!dx || !el.animate) return;
      el.animate(
        [
          { transform: `translateX(${dx}px)` },
          {
            transform: `translate(${dx * 0.42}px,${i ? 10 : -10}px) scale(.96)`,
            opacity: 0.68,
            offset: 0.48,
          },
          { transform: "none" },
        ],
        { duration: 265, easing: "cubic-bezier(.32,.02,.18,1)" },
      );
    });
  };
}
const motionOK = () =>
  !document.documentElement.hasAttribute("data-keyboard") &&
  !matchMedia("(prefers-reduced-motion: reduce)").matches;

// One moving line per list, including tabs that wrap onto a second row.
function trackTab(host: HTMLElement | null) {
  if (!host) return;
  const update = () => {
    const active = host.querySelector<HTMLElement>(
      ':scope > button:is([data-state="active"],[aria-current="page"])',
    );
    if (!active || !host.offsetWidth) {
      host.classList.remove("withInk");
      return;
    }
    host.classList.add("withInk");
    const width = Math.max(
      16,
      active.offsetWidth - (host.tagName === "NAV" ? 8 : 0),
    );
    host.style.setProperty(
      "--ink-shift",
      `translate(${active.offsetLeft + (active.offsetWidth - width) / 2}px,${active.offsetTop + active.offsetHeight - 3}px) scaleX(${width / 48})`,
    );
  };
  const resize = new ResizeObserver(() => {
    host.classList.add("inkResize");
    update();
    requestAnimationFrame(() => host.classList.remove("inkResize"));
  });
  resize.observe(host);
  const observer = new MutationObserver(update);
  observer.observe(host, {
    subtree: true,
    attributes: true,
    attributeFilter: ["aria-current", "data-state"],
  });
  update();
  return () => {
    resize.disconnect();
    observer.disconnect();
  };
}
export function init() {
  document.addEventListener(
    "keydown",
    () => document.documentElement.setAttribute("data-keyboard", ""),
    true,
  );
  document.addEventListener(
    "pointerdown",
    () => document.documentElement.removeAttribute("data-keyboard"),
    true,
  );

  mount(
    document.getElementById("notifications")!,
    <Toaster position="bottom-right" closeButton richColors />,
  );
}
// Resolve the visible headings when opened so switching tabs never leaves a stale index.
function ChapterMenu({
  host,
  labels,
}: {
  host: HTMLElement;
  labels: string[];
}) {
  const [items, setItems] = useState<
    { heading: HTMLElement; label: string; part: string }[]
  >([]);
  const [query, filter] = useState("");
  const [current, setCurrent] = useState(-1);
  const move = useRef<HTMLElement | null>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const book = host.closest<HTMLElement>(".folio")!;
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      if (!bar.current || !book.offsetHeight) return;
      const top = book.getBoundingClientRect().top;
      const ratio = Math.max(
        0,
        Math.min(1, -top / Math.max(1, book.offsetHeight - innerHeight)),
      );
      bar.current.style.transform = "scaleX(" + ratio + ")";
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const resize = new ResizeObserver(schedule);
    resize.observe(book);
    window.addEventListener("scroll", schedule, { passive: true });
    return () => {
      resize.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
    };
  }, [book]);
  function populate() {
    const list = Array.from(
      book.querySelectorAll<HTMLElement>(".folioPart"),
    ).flatMap((part, i) => {
      if (part.hidden) return [];
      const headings = Array.from(part.querySelectorAll<HTMLElement>("h2"));
      if (headings.length < 2)
        headings.push(...part.querySelectorAll<HTMLElement>(".folioAnchor h3"));
      return headings
        .filter((h) => h.offsetHeight > 0)
        .map((heading) => ({
          heading,
          label: heading.innerText.trim(),
          part: labels[i],
        }));
    });
    let index = 0;
    list.forEach(({ heading }, i) => {
      if (heading.getBoundingClientRect().top <= host.offsetHeight + 120)
        index = i;
    });
    setItems(list);
    setCurrent(index);
    filter("");
  }
  const show = items.filter((x) =>
    (x.part + x.label).toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <>
      <span className="readTrack" ref={bar} aria-hidden />
      <Popover.Root
        onOpenChange={(open) => {
          if (open) populate();
        }}
      >
        <Popover.Trigger className="openChapters" aria-label="本页目录">
          <ListTree size={17} />
          <span>目录</span>
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content
            className="chapterPicker"
            aria-label="本页目录"
            side="bottom"
            align="end"
            collisionPadding={14}
            sideOffset={9}
            onOpenAutoFocus={(e) => {
              if (matchMedia("(pointer: coarse)").matches) {
                e.preventDefault();
                (e.target as HTMLElement).focus();
              }
            }}
            onCloseAutoFocus={(e) => {
              const h = move.current;
              if (!h) return;
              move.current = null;
              e.preventDefault();
              h.tabIndex = -1;
              h.focus({ preventScroll: true });
              const pinned = book.querySelector<HTMLElement>(".cxNav");
              const pin =
                pinned &&
                getComputedStyle(pinned).position === "sticky" &&
                h.closest(".cxChapter")
                  ? pinned.offsetHeight
                  : 0;
              window.scrollBy({
                top:
                  h.getBoundingClientRect().top - host.offsetHeight - pin - 24,
                behavior: "instant",
              });
            }}
          >
            <div className="chapterHead">
              <b>本页目录</b>
              <Popover.Close
                onClick={() =>
                  (move.current =
                    book.querySelector<HTMLElement>(".folioTop h1"))
                }
              >
                <ArrowUp size={14} />
                回到开头
              </Popover.Close>
            </div>
            <input
              type="search"
              aria-label="查找本页章节"
              placeholder="查找章节标题"
              onKeyDown={(e) => {
                if (
                  e.nativeEvent.isComposing ||
                  !["Enter", "ArrowDown"].includes(e.key)
                )
                  return;
                const first =
                  e.currentTarget.parentElement?.querySelector<HTMLButtonElement>(
                    ".chapterResults button",
                  );
                if (!first) return;
                e.preventDefault();
                if (e.key === "Enter") first.click();
                else first.focus();
              }}
              value={query}
              onChange={(e) => filter(e.target.value)}
            />
            <div className="chapterResults">
              {show.map((item, i) => (
                <div key={items.indexOf(item)}>
                  {item.part !== show[i - 1]?.part && (
                    <small>{item.part}</small>
                  )}
                  <Popover.Close
                    aria-current={
                      item === items[current] ? "location" : undefined
                    }
                    onClick={() => (move.current = item.heading)}
                  >
                    {item.label}
                    <ChevronRight size={14} />
                  </Popover.Close>
                </div>
              ))}
              {!show.length && <p>没有找到章节，试试更短的词。</p>}
            </div>
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    </>
  );
}

export function panels(
  host: HTMLElement,
  labels: string[],
  value: number,
  change: (i: number) => void,
) {
  const glyphs: Record<string, typeof Orbit> = {
    全部分析: Sparkles,
    性格与优势: UserRound,
    事业与收入: BriefcaseBusiness,
    亲密关系: Heart,
    家庭相处: House,
    未来选择: Compass,
  };
  function Panels() {
    return (
      <Tabs.Root
        defaultValue={String(value)}
        onValueChange={(v) => change(Number(v))}
      >
        <Tabs.List
          ref={["folioTabs", "rdTabs"].includes(host.id) ? trackTab : undefined}
          className="segments"
          aria-label="切换内容"
        >
          {labels.map((s, i) => {
            const Icon = host.id === "scopeTabs" ? glyphs[s] : undefined;
            return (
              <Tabs.Trigger value={String(i)} key={s}>
                {Icon && <Icon size={17} aria-hidden />}
                {s}
              </Tabs.Trigger>
            );
          })}
        </Tabs.List>
      </Tabs.Root>
    );
  }
  mount(
    host,
    <>
      <Panels />
      {["folioTabs", "rdTabs"].includes(host.id) && (
        <div className="readingActions">
          {host.id === "folioTabs" && (
            <ChapterMenu host={host} labels={labels} />
          )}
          <button
            className="pauseRead"
            data-do="pauseReading"
            aria-label="稍后继续，回工作台"
            title="回工作台，当前页面会保留阅读位置"
          >
            <BookOpen size={16} aria-hidden />
            <span>稍后继续</span>
          </button>
        </div>
      )}
    </>,
  );
}
type Profile = { name: string; id: string; group: string; city: string };
type HomeData = {
  personal?: boolean;
  submitQuestion: (value: string) => void;
  personalHref?: string;
  people: Profile[];
  resume?: string;
  resumePart?: string;
  questions: HomeData["topics"];
  topics: { id: number; label: string; text: string }[];
};
export function header(active: string, logo: string, account = "") {
  const navigation = [
    ["home", "工作台"],
    ["people", "人物档案"],
    ["duo", "双人合盘"],
    ["ask", "问知"],
    ["library", "知识卡"],
    ["doc", "指南"],
  ];
  mount(
    document.getElementById("top")!,
    <>
      <button
        className="brand"
        data-do="home"
        aria-label="兔不乖·知间 ZHIJIAN，回工作台"
      >
        <img src={logo} alt="" />
        <span className="zjMark">
          兔不乖·知间<small>ZHIJIAN</small>
        </span>
      </button>
      <nav ref={trackTab} aria-label="工作台导航">
        {navigation.map(([id, title]) => (
          <button
            key={id}
            data-do={id}
            className={active === id ? "on" : ""}
            aria-current={active === id ? "page" : undefined}
          >
            {title}
          </button>
        ))}
      </nav>
      <div className="actions">
        <button
          className="loupe siteSearch"
          title="搜索人物、操作与知识卡 ⌘ K"
          data-do="find"
          aria-label="搜索"
        >
          <Search size={17} />
          <span className="keyTip">
            搜索 <kbd>⌘ K</kbd>
          </span>
        </button>
        <button
          className="loupe"
          title="导入文件"
          data-do="open"
          aria-label="导入文件"
        >
          <FolderOpen size={19} />
        </button>
        <button className="btn main" data-do="addnew" aria-label="添加人物">
          <Plus size={16} />
          添加人物
        </button>
        <button
          className="btn wsAccount"
          data-do="account"
          title={account ? "我的账号和报告" : "邮箱登录"}
          aria-label={account ? "我的账号" : "邮箱登录"}
        >
          <UserRound size={17} />
          <span>{account ? "我的账号" : "登录"}</span>
        </button>
        {account && (
          <button
            className="btn quickExit"
            data-do="logout"
            aria-label="退出登录"
          >
            <LogOut size={16} />
            退出
          </button>
        )}
      </div>
    </>,
  );
}
function Samples() {
  return (
    <Popover.Root>
      <Popover.Trigger className="exampleMenu">
        <BookOpen size={15} />
        示例报告
        <ChevronDown size={14} />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          className="exampleChoices"
          aria-label="示例报告"
          align="end"
          sideOffset={8}
          collisionPadding={14}
        >
          {[
            ["personalDemo", "人物详解", "星盘、八字与性格"],
            ["demo", "交叉验证", "从多个角度看同一个问题"],
            ["pairdemo", "双人合盘", "相处、分歧与解决办法"],
          ].map(([key, name, caption], i) => (
            <Popover.Close asChild key={key}>
              <button data-do={key}>
                <Seal index={i} />
                <span>
                  <b>{name}</b>
                  <small>{caption}</small>
                </span>
                <ChevronRight size={15} />
              </button>
            </Popover.Close>
          ))}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
// An illustration moves into the matching heading only after navigation succeeds.
export async function enterWay(
  from: HTMLButtonElement,
  navigate: () => Promise<void>,
) {
  const svg = from.querySelector("svg.bookplate");
  const source = motionOK() ? svg?.getBoundingClientRect() : null;
  await navigate();
  if (!source?.width || !motionOK() || from.offsetWidth) return;
  requestAnimationFrame(() => {
    const dest = document.querySelector<HTMLElement>(
      "main>section:not([hidden]) .windowMark",
    );
    if (!dest?.offsetWidth || !dest.animate || !motionOK()) return;
    const end = dest.getBoundingClientRect();
    if (end.top < 0 || end.bottom > innerHeight) return;
    const dx = source.left + source.width / 2 - end.left - end.width / 2;
    const dy = source.top + source.height / 2 - end.top - end.height / 2;
    const distance = Math.hypot(dx, dy);
    if (distance < 12) return;
    const fraction = Math.min(1, 320 / distance);
    dest.animate(
      [
        {
          opacity: fraction === 1 ? 0.94 : 0.24,
          transform: `translate(${dx * fraction}px,${dy * fraction}px) scale(${Math.min(1.55, source.width / end.width)})`,
        },
        { transform: "none", opacity: 1 },
      ],
      { duration: 280, easing: "cubic-bezier(.2,.78,.24,1)" },
    );
  });
}

function PromptDesk({ data }: { data: HomeData }) {
  const [draft, write] = useState("");
  const [previous, remember] = useState<string | null>(null);
  const [filter, select] = useState("精选");
  const input = useRef<HTMLTextAreaElement>(null);
  const choices =
    filter === "精选"
      ? data.topics
      : data.questions.filter((x) => x.label === filter);
  const replaceDraft = (text: string) => {
    write(text);
    const area = input.current;
    if (area?.animate && motionOK()) {
      area.getAnimations().forEach((a) => a.cancel());
      area.animate(
        [
          { transform: "translateY(5px)", opacity: 0.26 },
          { transform: "none", opacity: 1 },
        ],
        { duration: 185, easing: "cubic-bezier(.2,.78,.24,1)" },
      );
    }
    input.current?.focus({ preventScroll: true });
    if (input.current && input.current.getBoundingClientRect().top < 110)
      input.current.scrollIntoView({ block: "center" });
  };
  return (
    <section className="promptDesk">
      <div className="zjRow">
        <h2>写下你的困惑</h2>
        {previous !== null ? (
          <button
            onClick={() => {
              replaceDraft(previous);
              remember(null);
              input.current?.focus();
            }}
          >
            撤销替换
          </button>
        ) : filter === "精选" ? (
          <button data-do="rotate">
            <RefreshCw key={choices[0]?.id} size={14} />
            换一组
          </button>
        ) : (
          <span className="penStar">
            <PenLine size={18} />
          </span>
        )}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (draft.trim()) data.submitQuestion(draft.trim());
          else input.current?.focus();
        }}
      >
        <textarea
          ref={input}
          aria-label="写下你的问题"
          maxLength={1200}
          placeholder="最近有什么事，让你拿不定主意？"
          value={draft}
          onChange={(e) => {
            remember(null);
            write(e.target.value);
          }}
          onKeyDown={(e) => {
            if (
              !e.nativeEvent.isComposing &&
              e.key === "Enter" &&
              (e.metaKey || e.ctrlKey)
            ) {
              e.preventDefault();
              e.currentTarget.form?.requestSubmit();
            }
          }}
        />
        <div>
          <small>
            {draft.length
              ? draft.length + " / 1200"
              : "可从下面选一句，再改成自己的话"}
          </small>
          <button
            aria-label="继续提问"
            title="继续提问，下一步可关联人物"
            disabled={!draft.trim()}
          >
            <ArrowUp size={17} />
          </button>
        </div>
      </form>
      <Tabs.Root value={filter} onValueChange={select}>
        <Tabs.List ref={trackTab} aria-label="问题主题" className="promptTabs">
          {["精选", "职场", "恋爱", "家庭", "个人", "未来"].map((t) => (
            <Tabs.Trigger key={t} value={t}>
              {t}
            </Tabs.Trigger>
          ))}
        </Tabs.List>
        <Tabs.Content
          value={filter}
          className="promptList"
          key={filter + "-" + choices[0]?.id}
        >
          {choices.map(({ text, id }) => (
            <button
              key={id}
              onClick={() => {
                if (draft !== text) {
                  remember(draft || null);
                  replaceDraft(text);
                } else input.current?.focus();
              }}
              aria-pressed={draft === text}
            >
              <span>{text}</span>
              {draft === text ? (
                <Check size={15} />
              ) : (
                <ArrowUpRight size={15} />
              )}
            </button>
          ))}
        </Tabs.Content>
      </Tabs.Root>
    </section>
  );
}
function Dashboard({ data }: { data: HomeData }) {
  const { people, resume } = data;
  const panorama = useRef<HTMLElement>(null);
  useEffect(() => {
    const hero = panorama.current;
    if (!hero || !motionOK()) return;
    hero.classList.add("daybreak");
    const done = () => hero.classList.remove("daybreak");
    const timeout = setTimeout(done, 1400);
    document.addEventListener("keydown", done, { once: true });
    return () => {
      clearTimeout(timeout);
      document.removeEventListener("keydown", done);
    };
  }, []);
  const logged = document.body.classList.contains("hasAccount");

  const read = data.personal || data.personalHref;
  const label = read ? "我的完整分析" : "开始个人分析";
  return (
    <>
      <section
        className="zjSky"
        ref={panorama}
        onPointerMove={(e) => {
          if (e.pointerType !== "mouse" || !motionOK()) return;
          const host = e.currentTarget,
            rect = host.getBoundingClientRect();
          if (rect.width < 680) return;
          const dx = (e.clientX - rect.left) / rect.width - 0.5,
            dy = (e.clientY - rect.top) / rect.height - 0.5;
          const field = host.querySelector<SVGGElement>(".starField");
          const beads = host.querySelector<SVGGElement>(".skyBeads");
          const dial = host.querySelector<SVGGElement>(".skyDial");
          if (field)
            field.style.transform = `translate(${dx * 24}px,${dy * 11}px)`;
          if (beads) beads.style.transform = `rotate(${dx * 40 + dy * 12}deg)`;
          if (dial) dial.style.transform = `rotate(${dx * -13}deg)`;
        }}
        onPointerLeave={(e) =>
          e.currentTarget
            .querySelectorAll<SVGGElement>(".starField,.skyBeads,.skyDial")
            .forEach((el) => el.style.removeProperty("transform"))
        }
      >
        <Firmament />
        <div className="zjIntro">
          <div className="zjOverline">
            <span>✦</span> ZHIJIAN <i /> 个人与关系分析
          </div>
          <h1>
            知自己<span>，</span>知彼此
          </h1>
          <p>从星盘、八字、紫微到人格与优势，读懂你的选择和关系。</p>
          <div className="zjCTAs">
            {data.personalHref && !data.personal ? (
              <a className="zjCta" href={data.personalHref}>
                {label}
                <ArrowRight size={17} />
              </a>
            ) : (
              <button className="zjCta" data-do={read ? "myReading" : "person"}>
                {label}
                <ArrowRight size={17} />
              </button>
            )}
            <button
              className="zjCta alt"
              data-do={
                logged ? "account" : people.length ? "people" : "personalDemo"
              }
            >
              <BookOpen size={16} />
              {logged
                ? "我的报告"
                : people.length
                  ? "我的档案"
                  : "查看示例报告"}
            </button>
          </div>
        </div>
      </section>
      <div className="folioHeading">
        <h2>开始解读</h2>
        <i aria-hidden="true" />
        <Samples />
      </div>
      <div className="zjShortcuts">
        {[
          ["person", "知己", "分析自己", "看性格与天赋"],
          ["other", "知彼", "分析他人", "理解对方的需要"],
          ["duo", "之间", "双人合盘", "读懂彼此的差异"],
          ["ask", "问知", "有事想问", "理清眼前的选择"],
        ].map(([action, name, purpose, detail], i) => (
          <button key={action} className={"zjWay way" + i} data-do={action}>
            <Bookplate type={i} />
            <span>
              <em>{name}</em>
              <strong>{purpose}</strong>
              <small>{detail}</small>
            </span>
            <i className="turnArrow">
              <ArrowRight size={16} />
            </i>
          </button>
        ))}
      </div>
      {resume && (
        <button data-do="resume" className="zjResume">
          <FileText size={16} />
          {data.resumePart ? "继续阅读" : "继续上次分析"}
          <span>
            {resume}
            {data.resumePart ? " · " + data.resumePart : ""}
          </span>
          <ChevronRight size={15} />
        </button>
      )}
      <div className="zjShelf">
        <section className="zjProfiles">
          <div className="zjRow">
            <h2>人物档案</h2>
            {people.length > 0 && (
              <span className="shelfCount">{people.length}</span>
            )}
            <button data-do="people">
              查看全部
              <ArrowRight size={14} />
            </button>
          </div>
          {people.length > 0 ? (
            <div className="zjRoster">
              {people.slice(0, 3).map((x, i) => (
                <div key={x.id}>
                  <button data-do={"use-" + x.id} className="zjView">
                    <span className={"avatar tone" + i}>
                      {Array.from(x.name)[0]}
                    </span>
                    <span>
                      <b>{x.name}</b>
                      <small>
                        {[x.group, x.city].filter(Boolean).join(" · ") ||
                          "个人档案"}
                      </small>
                    </span>
                  </button>
                  <button
                    data-do={"pairwith-" + x.id}
                    title={"与" + x.name + "合盘"}
                  >
                    <Orbit size={16} />
                    合盘
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="zjEmpty">
              <button data-do="addnew">
                <span className="firstFile">
                  <Seal index={0} />
                  <Plus size={16} />
                </span>
                <div>
                  <b>添加第一位人物</b>
                  <small>只需昵称和性别，之后可随时补资料</small>
                </div>
                <ChevronRight size={17} />
              </button>
              <button data-do="open">
                <FolderOpen size={16} />
                导入已有档案
              </button>
            </div>
          )}
          <p className="zjLocal">
            <LockKeyhole size={13} />
            {logged ? "人物档案已连接至个人账号" : "访客资料仅保留在此浏览器"}
            {!logged && <button data-do="account">登录同步</button>}
          </p>
        </section>
        <PromptDesk data={data} />
      </div>
    </>
  );
}
export function home(data: HomeData) {
  mount(document.getElementById("home")!, <Dashboard data={data} />);
}

export function windowArt(host: HTMLElement, type: number) {
  mount(host, <Bookplate type={type} />);
}
export function readingTools(host: HTMLElement, linked: boolean) {
  const tools = [
    ["again", "修改资料", PenLine],
    ["keep", linked ? "保存档案" : "存入人物库", UserRound],
    ["save", "保存记录", FileText],
    ["bookDownload", "下载可打印报告", BookOpen],
    ["export", "导出 Markdown", FolderOpen],
  ] as const;
  mount(
    host,
    <Popover.Root>
      <Popover.Trigger className="btn sm">
        报告工具
        <ChevronDown size={15} />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          className="toolPaper"
          aria-label="报告工具"
          align="end"
          sideOffset={8}
          collisionPadding={12}
        >
          {tools.map(([id, label, Icon]) => (
            <Popover.Close asChild key={id}>
              <button data-do={id}>
                <Icon size={16} />
                {label}
              </button>
            </Popover.Close>
          ))}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>,
  );
}
