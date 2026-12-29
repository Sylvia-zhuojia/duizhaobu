// Adapted from Kitroom Palette, Notice and Panels (see LICENSE).
import { useState, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { Command } from "cmdk";
import { Toaster, toast } from "sonner";
import { Tabs } from "radix-ui";
import {
  Search,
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
  RefreshCw,
  ChevronRight,
  FileText,
} from "lucide-react";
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
export function init() {
  mount(
    document.getElementById("notifications")!,
    <Toaster position="bottom-right" closeButton richColors />,
  );
}
export function panels(
  host: HTMLElement,
  labels: string[],
  value: number,
  change: (i: number) => void,
) {
  function Panels() {
    return (
      <Tabs.Root
        defaultValue={String(value)}
        onValueChange={(v) => change(Number(v))}
      >
        <Tabs.List className="segments" aria-label="切换内容">
          {labels.map((s, i) => (
            <Tabs.Trigger value={String(i)} key={s}>
              {s}
            </Tabs.Trigger>
          ))}
        </Tabs.List>
      </Tabs.Root>
    );
  }
  mount(host, <Panels />);
}
type Profile = { name: string; id: string; group: string; city: string };
type HomeData = {
  personal?: boolean;
  submitQuestion: (value: string) => void;
  personalHref?: string;
  people: Profile[];
  resume?: string;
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
      <nav aria-label="工作台导航">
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
          className="loupe"
          title="搜索人物、操作与知识卡 ⌘ K"
          data-do="find"
          aria-label="搜索"
        >
          <Search size={19} />
        </button>
        <button
          className="loupe"
          title="导入文件"
          data-do="open"
          aria-label="导入文件"
        >
          <FolderOpen size={19} />
        </button>
        <button className="btn main" data-do="addnew">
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
      </div>
    </>,
  );
}
function Dashboard({ data }: { data: HomeData }) {
  const { people, topics, resume } = data;
  const logged = document.body.classList.contains("hasAccount");
  const [draft, write] = useState("");
  const read = data.personal || data.personalHref;
  const label = read ? "我的完整分析" : "开始个人分析";
  return (
    <>
      <section className="zjSky">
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
      <div className="zjShortcuts">
        {[
          ["person", "知己", "分析自己", "性格、天赋和人生方向"],
          ["other", "知彼", "分析他人", "表达方式与内心需要"],
          ["duo", "之间", "双人合盘", "相处默契与分歧解法"],
          ["ask", "问知", "有事想问", "理清困惑，找到下一步"],
        ].map(([action, name, purpose, detail], i) => (
          <button key={action} className={"zjWay way" + i} data-do={action}>
            <Seal index={i} />
            <span>
              <strong>{name}</strong>
              <em>{purpose}</em>
              <small>{detail}</small>
            </span>
            <ArrowUpRight size={16} />
          </button>
        ))}
      </div>
      {resume && (
        <button data-do="resume" className="zjResume">
          <FileText size={16} />
          继续上次分析<span>{resume}</span>
          <ChevronRight size={15} />
        </button>
      )}
      <div className="zjShelf">
        <section className="zjProfiles">
          <div className="zjRow">
            <h2>人物档案</h2>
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
                <span>
                  <Plus size={21} />
                </span>
                <div>
                  <b>添加第一位人物</b>
                  <small>保存一次资料，随时分析或合盘</small>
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
        <section className="zjAsk">
          <div className="zjRow">
            <h2>从一个问题开始</h2>
            <button data-do="rotate">
              <RefreshCw size={14} />
              换一组
            </button>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              data.submitQuestion(draft.trim());
            }}
          >
            <MessagesSquare size={18} />
            <input
              aria-label="写下你的问题"
              maxLength={1200}
              placeholder="写下最近让你纠结的一件事…"
              value={draft}
              onChange={(e) => write(e.target.value)}
            />
            <button aria-label="继续提问" title="继续提问">
              <ArrowRight size={18} />
            </button>
          </form>
          <div className="zjQuestions">
            {topics.map(({ id, label, text }) => (
              <button key={id} data-do={"topic-" + id}>
                <small>{label}</small>
                <span>{text}</span>
                <ChevronRight size={15} />
              </button>
            ))}
          </div>
        </section>
      </div>
      <div className="zjSamples">
        <button data-do="personalDemo">
          <Sparkles size={15} />
          个人解读示例
        </button>
        <button data-do="demo">
          <BookOpen size={15} />
          交叉验证示例
        </button>
        <button data-do="pairdemo">
          <Orbit size={15} />
          双人合盘示例
        </button>
      </div>
    </>
  );
}
export function home(data: HomeData) {
  mount(document.getElementById("home")!, <Dashboard data={data} />);
}
