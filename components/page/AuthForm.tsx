"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { PasswordField, TextField } from "@/components/ui/Field";
import { SocialButton } from "@/components/ui/SocialButton";
import { authPage as c } from "@/content/pages";
import { isMock } from "@/lib/api-client";
import { emailLogin, emailSignup, restoreSession, userKey } from "@/lib/auth-api";
import { CODE_LENGTH, sendVerificationCode, takeVerificationToken, verifyCode } from "@/lib/email-verification";
import { flushPending, signIn } from "@/lib/session";
import { startSocialLogin } from "@/lib/social-auth";

/**
 * AuthForm — 로그인 · 회원가입 한 부품(mode로 바꿔요).
 * 순서(메모 145~151·164·165): 제목(title-lg) → 이메일·비밀번호 → 주 버튼 → 소셜 아이콘 버튼 3칸(카카오·구글·네이버, 각 서비스 가이드 색) →
 * 로그인: '회원가입 | 비밀번호 찾기'(가운데) / 회원가입: '이미 계정이 있나요? 로그인'.
 * 12/05 MAC-Studio 이식: 칸 검사는 그대로, 통과하면 팀 서비스 기능으로 로그인 · 가입해요(lib/auth-api — mock이면 서버 없이).
 *  - 회원가입은 팀 서버 규칙대로 2단계: 정보 입력 → 이메일 인증코드 확인 → 가입(같은 카드 안에서 바뀌어요).
 *  - 소셜 = 팀 lib/social-auth 팝업, 비밀번호 찾기 = /reset-password. 서버 오류는 아래 안내 칸(role=status)에 보여 줘요.
 *  - 끝나면 편집 툴에서 맡겨 둔 차트를 저장하고 마이페이지(또는 ?next=)로 가요.
 * 12/01(팀 서비스): 회원가입은 '[필수] 이용약관 및 개인정보처리방침 동의' 체크가 있어야 가입할 수 있어요.
 */
type Mode = "login" | "signup";
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const clock = (ms: number) => {
  const sec = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
};

export function AuthForm({ mode }: { mode: Mode }) {
  const t = c[mode];
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [agree, setAgree] = useState({ age: false, terms: false, privacy: false });
  const [err, setErr] = useState<{ email?: string; pw?: string; pw2?: string; agree?: string }>({});
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  // 가입 2단계(이메일 인증)
  const [step, setStep] = useState<"form" | "code">("form");
  const [code, setCode] = useState("");
  const [codeErr, setCodeErr] = useState("");
  const [sent, setSent] = useState({ devCode: "", expiresAt: 0, sentAt: 0, resendAfterMs: 0 });
  const [now, setNow] = useState(0);
  const router = useRouter();
  const normalized = email.trim().toLowerCase();

  useEffect(() => {
    if (step !== "code") return;
    const tick = () => setNow(Date.now());
    tick();
    const timer = setInterval(tick, 500);
    return () => clearInterval(timer);
  }, [step, sent.sentAt]);

  const finish = () => {
    flushPending(); // 편집 툴에서 저장하려다 로그인하러 왔다면 그 차트를 바로 저장
    const to = new URLSearchParams(window.location.search).get("next");
    router.push(to && to.startsWith("/") ? to : "/mypage");
  };
  const fail = (e: unknown, fallback: string) => setNotice(e instanceof Error && e.message ? e.message : fallback);

  const sendCode = async () => {
    setBusy(true);
    setNotice("");
    const res = await sendVerificationCode(normalized);
    setBusy(false);
    if (!res.ok) return setNotice(res.error);
    setSent({ devCode: res.devCode ?? "", expiresAt: res.expiresAt, sentAt: res.sentAt, resendAfterMs: res.resendAfterMs });
    setNow(res.sentAt); // the timer effect keeps it current from here
    setCode("");
    setCodeErr("");
    setStep("code");
  };

  const doLogin = async () => {
    setBusy(true);
    setNotice("");
    try {
      signIn(userKey(await emailLogin(normalized, pw)));
      finish();
    } catch (e) {
      fail(e, c.failed.login);
    } finally {
      setBusy(false);
    }
  };

  // 코드는 다 채워도 바로 확인하지 않아요 — 오타 한 번에 제한된 기회를 쓰지 않게, 버튼(또는 Enter)으로만
  const checkCode = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (code.length !== CODE_LENGTH) return setCodeErr(c.code.length(CODE_LENGTH));
    setBusy(true);
    const res = await verifyCode(normalized, code);
    if (!res.ok) {
      setBusy(false);
      setCodeErr(res.error);
      if (res.reason !== "wrong") setCode("");
      return;
    }
    try {
      signIn(userKey(await emailSignup(normalized, pw, takeVerificationToken(normalized))));
      finish();
    } catch (err) {
      setCodeErr(err instanceof Error && err.message ? err.message : c.failed.signup);
      setCode("");
    } finally {
      setBusy(false);
    }
  };

  const social = async (provider: (typeof c.social)[number]["key"]) => {
    setNotice("");
    // 팝업이 막혀 페이지째 다녀와야 할 때 돌아올 곳
    const to = new URLSearchParams(window.location.search).get("next");
    const outcome = await startSocialLogin(provider, to && to.startsWith("/") ? to : "/mypage");
    if (!outcome) return; // 팝업을 닫았어요
    if (!outcome.ok) {
      if (outcome.code !== "ACCESS_DENIED") setNotice(outcome.message);
      return;
    }
    if ("reauth" in outcome) return; // 회원 탈퇴 화면에서만 써요
    // 팝업은 다른 창이라 받은 토큰이 이 창에 없어요 — 같이 쓰는 refresh 쿠키로 이 창의 토큰을 받아요
    await restoreSession();
    signIn(userKey(outcome.user));
    finish();
  };

  /* 오류가 떠 있는 칸은 고치는 즉시 다시 검사해서, 해결되면 경고 문구와 빨간 테두리를 바로 지워요 */
  const emailError = (v: string) => (!v.trim() ? c.email.empty : !EMAIL.test(v.trim()) ? c.email.invalid : undefined);
  const pwError = (v: string) => (!v ? c.password.empty : mode === "signup" && v.length < 8 ? c.password.short : undefined);
  const pw2Error = (v: string, base: string) => (v !== base ? c.confirm.mismatch : undefined);
  const recheck = (patch: { email?: string; pw?: string; pw2?: string; agree?: boolean }) =>
    setErr((cur) => {
      const n = { ...cur };
      if (patch.email !== undefined && cur.email) n.email = emailError(patch.email);
      if (patch.pw !== undefined && cur.pw) n.pw = pwError(patch.pw);
      // 비밀번호를 고치면 '비밀번호 확인' 불일치 경고도 같이 다시 따져요
      if (patch.pw !== undefined && cur.pw2 && !pwError(patch.pw)) n.pw2 = pw2Error(pw2, patch.pw);
      if (patch.pw2 !== undefined && cur.pw2) n.pw2 = pw2Error(patch.pw2, pw);
      if (patch.agree && cur.agree) n.agree = undefined;
      return n;
    });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next: typeof err = {};
    if (!email.trim()) next.email = c.email.empty;
    else if (!EMAIL.test(email.trim())) next.email = c.email.invalid;
    if (!pw) next.pw = c.password.empty;
    else if (mode === "signup" && pw.length < 8) next.pw = c.password.short;
    if (mode === "signup" && !next.pw && pw2 !== pw) next.pw2 = c.confirm.mismatch;
    if (mode === "signup" && !(agree.age && agree.terms && agree.privacy)) next.agree = c.agree.error;
    setErr(next);
    if (Object.keys(next).length > 0) return;
    if (mode === "login") void doLogin();
    else void sendCode();
  };

  if (mode === "signup" && step === "code") {
    const remaining = Math.max(0, sent.expiresAt - now);
    const resendIn = Math.max(0, sent.sentAt + sent.resendAfterMs - now);
    return (
      <div className="w-full max-w-card-md">
        <h1 className="text-title-lg text-text-primary">{c.code.title}</h1>
        <p className="mt-3 text-body-md text-text-secondary">{c.code.lead(normalized, CODE_LENGTH)}</p>
        {isMock && sent.devCode && (
          <p role="note" className="mt-4 rounded-md bg-bg-secondary px-4 py-3 text-body-sm text-text-secondary">
            {c.code.demo}
            <span className="mt-1 block text-title-sm font-bold tracking-[0.3em] text-text-primary">{sent.devCode}</span>
          </p>
        )}
        <form noValidate onSubmit={checkCode} className="mt-10 flex flex-col gap-5">
          <TextField
            id="signup-code"
            label={c.code.label}
            autoFocus
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={CODE_LENGTH}
            placeholder={"0".repeat(CODE_LENGTH)}
            value={code}
            onChange={(e) => {
              setCode(e.target.value.replace(/\D/g, "").slice(0, CODE_LENGTH));
              setCodeErr("");
            }}
            error={codeErr}
          />
          <div className="flex items-center justify-between text-body-sm">
            <span aria-live="off" className="text-text-secondary">
              {remaining > 0 ? (
                <>
                  {c.code.left} <b className="font-semibold text-text-primary tabular-nums">{clock(remaining)}</b>
                </>
              ) : (
                <span className="text-status-error">{c.code.expired}</span>
              )}
            </span>
            <button type="button" onClick={sendCode} disabled={busy || resendIn > 0} className="font-semibold text-text-secondary hover:text-text-primary disabled:text-text-disabled">
              {resendIn > 0 ? c.code.resendIn(Math.ceil(resendIn / 1000)) : c.code.resend}
            </button>
          </div>
          <Button type="submit" size="lg" className="mt-1 w-full" disabled={busy || code.length !== CODE_LENGTH}>
            {busy ? c.code.checking : c.code.submit}
          </Button>
        </form>
        <p className="mt-8 text-center text-body-sm">
          <button
            type="button"
            onClick={() => {
              setStep("form");
              setCodeErr("");
            }}
            className="font-semibold text-text-secondary hover:text-text-primary"
          >
            {c.code.changeEmail}
          </button>
        </p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-card-md">
      {/* 메모 147: 제목 작게 · 146: 설명 삭제 */}
      <h1 className="text-title-lg text-text-primary">{t.title}</h1>

      <form noValidate onSubmit={submit} className="mt-10 flex flex-col gap-5">
        <TextField
          id={`${mode}-email`}
          label={c.email.label}
          type="email"
          autoComplete="email"
          placeholder={c.email.placeholder}
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            recheck({ email: e.target.value });
          }}
          error={err.email}
        />
        <PasswordField
          id={`${mode}-pw`}
          label={c.password.label}
          showLabel={c.password.show}
          hideLabel={c.password.hide}
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          placeholder={mode === "signup" ? c.password.placeholder : undefined}
          value={pw}
          onChange={(e) => {
            setPw(e.target.value);
            recheck({ pw: e.target.value });
          }}
          error={err.pw}
        />
        {mode === "signup" && (
          <PasswordField
            id={`${mode}-pw2`}
            label={c.confirm.label}
            showLabel={c.password.show}
            hideLabel={c.password.hide}
            autoComplete="new-password"
            placeholder={c.confirm.placeholder}
            value={pw2}
            onChange={(e) => {
              setPw2(e.target.value);
              recheck({ pw2: e.target.value });
            }}
            error={err.pw2}
          />
        )}
        {mode === "signup" && (
          <div className="flex flex-col gap-2.5">
            {(
              [
                { key: "age", body: <>{c.agree.age}</> },
                {
                  key: "terms",
                  body: (
                    <>
                      <Link href="/terms" className="underline underline-offset-2 hover:text-text-brand">
                        {c.agree.terms}
                      </Link>
                      {c.agree.tail}
                    </>
                  ),
                },
                {
                  key: "privacy",
                  body: (
                    <>
                      <Link href="/privacy" className="underline underline-offset-2 hover:text-text-brand">
                        {c.agree.privacy}
                      </Link>
                      {c.agree.tail}
                    </>
                  ),
                },
              ] as const
            ).map((item) => (
              <label key={item.key} className="flex cursor-pointer items-center gap-3 text-body-md text-text-primary">
                <input
                  type="checkbox"
                  checked={agree[item.key]}
                  onChange={(e) => {
                    setAgree({ ...agree, [item.key]: e.target.checked });
                    const all = { ...agree, [item.key]: e.target.checked };
                    recheck({ agree: all.age && all.terms && all.privacy });
                  }}
                  aria-invalid={!!err.agree}
                  aria-describedby={err.agree ? "signup-agree-error" : undefined}
                  className="size-5 shrink-0 cursor-pointer accent-(--color-bg-brand)"
                />
                <span>
                  <span className="font-semibold text-text-brand">{c.agree.required}</span> {item.body}
                </span>
              </label>
            ))}
            {err.agree && (
              <p id="signup-agree-error" className="mt-1.5 text-body-sm text-status-error">
                {err.agree}
              </p>
            )}
          </div>
        )}
        <Button type="submit" size="lg" className="mt-1 w-full" disabled={busy}>
          {t.submit}
        </Button>
      </form>

      {/* 메모 150: 소셜 로그인은 로그인 버튼 아래 같은 너비의 아이콘 버튼 3칸 */}
      <div className="mt-4 grid grid-cols-3 gap-2">
        {c.social.map((s) => (
          <SocialButton key={s.key} kind={s.key} label={s.label} iconOnly onClick={() => void social(s.key)} />
        ))}
      </div>

      <p role="status" className={`mt-4 rounded-md bg-bg-secondary px-4 py-3 text-body-sm text-text-secondary ${notice ? "" : "sr-only"}`}>
        {notice}
      </p>

      {/* 메모 164·165: 로그인은 아래 가운데 '회원가입 | 비밀번호 찾기'(비밀번호 찾기는 서버가 없어 안내 문장만) · 회원가입은 '이미 계정이 있나요? 로그인' */}
      {mode === "login" ? (
        <p className="mt-8 flex items-center justify-center gap-3 text-body-sm">
          <Link href={t.switchLink.href} className="font-semibold text-text-secondary hover:text-text-primary">
            {t.switchLink.label}
          </Link>
          <span aria-hidden className="h-3 w-px bg-border-strong" />
          <Link href={c.findHref} className="font-semibold text-text-secondary hover:text-text-primary">
            {c.findPassword}
          </Link>
        </p>
      ) : (
        <p className="mt-8 text-center text-body-sm text-text-secondary">
          {t.switchText}{" "}
          <Link href={t.switchLink.href} className="font-semibold text-text-brand hover:underline">
            {t.switchLink.label}
          </Link>
        </p>
      )}
    </div>
  );
}
