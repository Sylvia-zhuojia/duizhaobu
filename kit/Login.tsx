// Kitroom's Passcode (see LICENSE), with a single autofill/paste target.
import { useState, useEffect, useRef, type FormEvent } from "react";
import { createRoot } from "react-dom/client";
import { OTPInput, REGEXP_ONLY_DIGITS } from "input-otp";

type Props = {
  preview: boolean;
  send: (email: string) => Promise<{ previewCode?: string }>;
  verify: (email: string, code: string) => Promise<void>;
};
const deadlines = new Map<string, number>();
function Login({ preview, send, verify }: Props) {
  const [address, changeAddress] = useState(""),
    [sent, setSent] = useState(false),
    [code, changeCode] = useState("");
  const [busy, setBusy] = useState(""),
    [hint, setHint] = useState(""),
    [error, setError] = useState("");
  const [time, tick] = useState(Date.now);
  const target = useRef<HTMLInputElement>(null);
  const email = address.trim().toLowerCase();
  const left = Math.max(
    0,
    Math.ceil(((deadlines.get(email) || 0) - time) / 1000),
  );
  useEffect(() => {
    if (!left) return;
    const t = setTimeout(() => tick(Date.now()), 1000);
    return () => clearTimeout(t);
  }, [time, left]);
  useEffect(() => {
    if (sent && !busy) target.current?.focus();
  }, [sent, busy]);
  async function run(action: "send" | "verify") {
    if (busy) return;
    if (action === "send" && left) {
      setSent(true);
      return;
    }
    setBusy(action);
    setError("");
    try {
      if (action === "send") {
        const result = await send(email);
        deadlines.set(email, Date.now() + 60000);
        tick(Date.now());
        changeCode("");
        setHint(result.previewCode || "");
        setSent(true);
      } else {
        if (code.length !== 6) throw Error("请填完整的 6 位验证码。");
        await verify(email, code);
      }
    } catch (e) {
      setError(
        e instanceof TypeError
          ? "连接暂时中断，请检查网络后重试。"
          : e instanceof Error
            ? e.message
            : "请稍后再试。",
      );
      if (action === "verify") changeCode("");
    } finally {
      setBusy("");
    }
  }
  const submit = (e: FormEvent) => {
    e.preventDefault();
    void run(sent ? "verify" : "send");
  };
  return (
    <form className="zjLogin" onSubmit={submit}>
      <h3>{sent ? "输入邮箱验证码" : "登录后，换台设备也能继续"}</h3>
      {preview && (
        <div className="loginTrial">本机演示 · 仅限虚构邮箱和示例资料</div>
      )}
      {!sent ? (
        <>
          <p>
            首次验证自动创建账号。登录后可以同步人物档案、个人分析和合盘报告。
          </p>
          <label>
            邮箱地址
            <input
              type="email"
              required
              autoFocus
              autoComplete="email"
              inputMode="email"
              id="wsEmail"
              maxLength={250}
              readOnly={!!busy}
              value={address}
              placeholder={preview ? "demo@example.test" : "name@example.com"}
              onChange={(e) => {
                changeAddress(e.target.value);
                setError("");
                tick(Date.now());
              }}
            />
          </label>
          <button
            className="btn main"
            id="wsSend"
            type="submit"
            disabled={!!busy}
          >
            {busy ? "正在发送…" : left ? "继续输入验证码" : "获取验证码"}
          </button>
          <small>本机资料不会自动上传。登录后可选择导入。</small>
        </>
      ) : (
        <>
          <p>
            已发至 <strong>{email}</strong>，10 分钟内有效。
          </p>
          {preview && hint && (
            <div id="wsSent" role="status">
              演示验证码　{hint}
            </div>
          )}
          <div className="kr-otp">
            <OTPInput
              id="wsCode"
              ref={target}
              aria-label="六位数字验证码"
              autoComplete="one-time-code"
              value={code}
              onChange={(v) => {
                changeCode(v);
                setError("");
              }}
              maxLength={6}
              disabled={!!busy}
              pattern={REGEXP_ONLY_DIGITS}
              pasteTransformer={(value) => value.replace(/\D/g, "")}
              inputMode="numeric"
              pushPasswordManagerStrategy="none"
              render={({ slots }) => (
                <div className="kr-digits">
                  {slots.map(({ char, isActive }, i) => (
                    <span key={i} className={isActive ? "current" : ""}>
                      {char}
                    </span>
                  ))}
                </div>
              )}
            />
          </div>
          <div className="loginLinks">
            <button
              type="button"
              className="link"
              id="wsBack"
              disabled={!!busy}
              onClick={() => {
                setSent(false);
                changeCode("");
                setError("");
              }}
            >
              更换邮箱
            </button>
            <button
              type="button"
              className="link"
              id="wsResend"
              disabled={!!busy || left > 0}
              onClick={() => void run("send")}
            >
              {left
                ? left + " 秒后重发"
                : busy === "send"
                  ? "正在发送…"
                  : "重新发送"}
            </button>
          </div>
          <button
            type="submit"
            id="wsLogin"
            className="btn main"
            disabled={!!busy || code.length !== 6}
          >
            {busy === "verify" ? "正在验证…" : "登录并同步"}
          </button>
          <small>登录状态保留 7 天。使用公用设备后请退出账号。</small>
        </>
      )}
      {error && (
        <p className="loginError" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
export function renderLogin(node: HTMLElement, props: Props) {
  const root = createRoot(node);
  root.render(<Login {...props} />);
  return () => root.unmount();
}
