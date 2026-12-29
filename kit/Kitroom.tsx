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
  Compass,
  Quote,
  Heart,
  Star,
  Moon,
  Sun,
  ChevronRight,
  FileText,
} from "lucide-react";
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
  personalHref?: string;
  people: Profile[];
  resume?: string;
  topics: { id: number; label: string; text: string }[];
};
export function header(active: string, logo: string, account = "") {
  mount(
    document.getElementById("top")!,
    <>
      <button
        className="brand"
        data-do="home"
        aria-label="兔不乖·知间 ZHIJIAN，回工作台"
        title="回工作台"
      >
        <img src={logo} alt="" />
        <span className="zjMark">
          兔不乖·知间<small>ZHIJIAN</small>
        </span>
      </button>
      <nav aria-label="工作台导航">
        {(
          [
            ["person", "知己", "分析自己"],
            ["other", "知彼", "分析他人"],
            ["duo", "之间", "双人合盘"],
            ["ask", "问知", "有事想问"],
            ["people", "知库", "人物档案"],
            ["library", "知识卡", "知识库"],
            ["doc", "指南", "使用指南"],
          ] as [Key, string, string][]
        ).map(([id, title, caption]) => {
          const Icon = icons[id];
          return (
            <button
              key={id}
              data-do={id}
              className={active === id ? "on" : ""}
              aria-current={active === id ? "page" : undefined}
            >
              <Icon size={17} />
              <span>
                {title}
                <small>{caption}</small>
              </span>
            </button>
          );
        })}
      </nav>
      <div className="actions">
        <button
          className="loupe"
          title="搜索 ⌘ K"
          data-do="find"
          aria-label="搜索"
        >
          <Search size={19} />
        </button>
        <button className="btn" data-do="open">
          <FolderOpen size={16} />
          导入
        </button>
        <button className="btn main" data-do="addnew">
          <Plus size={17} />
          添加人物
        </button>
        <button
          className="btn wsAccount"
          data-do="account"
          title={account || "邮箱登录"}
          aria-label={account ? "我的账号" : "邮箱登录"}
        >
          <UserRound size={16} />
          <span>{account ? "我的账号" : "登录"}</span>
        </button>
      </div>
    </>,
  );
}
function Mini({ index }: { index: number }) {
  return (
    <span aria-hidden className={"canvas mini" + index}>
      {index === 0 ? (
        <>
          <span className="stack"></span>
          <span className="snapshot">
            <span className="face">
              <UserRound size={29} />
            </span>
            <span className="personLines">
              <b>我的性格与优势</b>
              <span>
                <i>沟通</i>
                <i>思考</i>
                <i>行动</i>
              </span>
            </span>
          </span>
          <span className="sticker">
            <Sparkles size={22} />
          </span>
        </>
      ) : index === 3 ? (
        <>
          <span className="zjOrbit"></span>
          <span className="zjPerson">
            <UserRoundSearch size={38} strokeWidth={1.65} />
          </span>
          <span className="zjLabel">沟通偏好</span>
          <span className="zjLabel zjRight">情绪需求</span>
        </>
      ) : index === 1 ? (
        <>
          <span className="bubble">换份工作会更好吗？</span>
          <span className="reply">
            <MessagesSquare size={17} />
            先聊聊你的顾虑吧
          </span>
        </>
      ) : (
        <>
          <span className="circleChart">
            {[0, 1, 2, 3, 4, 5, 6, 7].map((n) => (
              <i key={n} style={{ transform: "rotate(" + n * 22.5 + "deg)" }} />
            ))}
            <Sun size={31} />
          </span>
          <span className="circleChart second">
            <Moon size={31} />
          </span>
          <span className="join">
            <Heart size={21} fill="currentColor" />
          </span>
        </>
      )}
      <Star size={13} className="shine" />
      <Sparkles size={17} className="glint" />
    </span>
  );
}
export function home(data: HomeData, skyDial: string) {
  const { people, topics, resume } = data;
  mount(
    document.getElementById("home")!,
    <>
      <div className="krHero">
        <img alt="" className="skyDial" src={skyDial} />
        <h1>
          兔不乖·<em>知间</em> <span className="zjLatin">ZHIJIAN</span>
        </h1>
        <p>知自己，知彼此。</p>
        <button className="searchStart" data-do="find">
          <Search size={19} />
          搜索人物、知识卡，或直接提问<kbd>⌘ K</kbd>
        </button>
      </div>
      {data.personal ? (
        <button className="openReading" data-do="myReading">
          <FileText size={21} />
          <span>
            我的完整分析
            <small>
              {document.body.classList.contains("hasAccount")
                ? "账号读本 · 查看完整个人分析"
                : "本机私人版 · 查看全部主题和两种时辰"}
            </small>
          </span>
          <ChevronRight size={20} />
        </button>
      ) : data.personalHref ? (
        <a className="openReading" href={data.personalHref}>
          <FileText size={21} />
          <span>
            我的完整分析<small>打开本机私人版 · 含生辰与排盘对照</small>
          </span>
          <ChevronRight size={20} />
        </a>
      ) : null}
      {resume && (
        <button data-do="resume" className="resume">
          <FileText size={17} />
          继续上次分析<span>{resume}</span>
          <ChevronRight size={16} />
        </button>
      )}
      <div className="sectionTitle">
        <h2>开始分析</h2>
        <small>
          <LockKeyhole size={13} />
          {document.body.classList.contains("hasAccount")
            ? "已登录 · 人物与报告按账号保存"
            : "访客模式 · 资料保存在当前浏览器"}
        </small>
      </div>
      <div className="quick">
        {[
          ["person", "知己", "分析自己", "看自身优势、事业与感情"],
          ["other", "知彼", "分析他人", "理解对方的表达和需要"],
          ["duo", "之间", "双人合盘", "看两人的差异和相处方式"],
          ["ask", "问知", "有事想问", "理清困惑，找到下一步"],
        ].map(([id, name, purpose, sub], i) => (
          <button key={id} data-do={id} className="launch">
            <Mini index={[0, 3, 2, 1][i]} />
            <span className="launchDetails">
              <span>
                <b>{name}</b>
                <span className="zjPurpose">{purpose}</span>
                <small>{sub}</small>
              </span>
              <span className="goArrow">
                <ArrowUpRight size={20} />
              </span>
            </span>
          </button>
        ))}
      </div>
      {people.length > 0 && (
        <>
          <div className="sectionTitle">
            <h2>知库 · 最近更新</h2>
            <button data-do="people">
              全部人物
              <ArrowRight size={14} />
            </button>
          </div>
          <div className="recent">
            {people.slice(0, 4).map((p, i) => (
              <button key={p.id} data-do={"use-" + p.id}>
                <span className={"avatar tone" + i}>
                  {Array.from(p.name)[0]}
                </span>
                <span>
                  <b>{p.name}</b>
                  <small>{p.group || p.city || "个人档案"}</small>
                </span>
                <ChevronRight size={16} />
              </button>
            ))}
          </div>
        </>
      )}
      <div className="sectionTitle">
        <h2>从一个问题开始</h2>
        <button data-do="rotate">
          <Compass size={16} />
          换一组
        </button>
      </div>
      <div className="topicList">
        {topics.map(({ id, label, text }) => (
          <button key={id} data-do={"topic-" + id}>
            <Quote size={14} />
            <b>{label}</b>
            {text}
            <ChevronRight size={16} />
          </button>
        ))}
      </div>
      <div className="demos">
        <button data-do="personalDemo">
          <Sparkles size={16} />
          看人物详解示例
        </button>
        <button data-do="demo">
          <BookOpen size={16} />
          看交叉验证示例
        </button>
        <button data-do="pairdemo">
          <Orbit size={16} />
          看双人合盘示例
        </button>
      </div>
    </>,
  );
}
