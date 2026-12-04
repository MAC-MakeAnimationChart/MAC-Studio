"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { PasswordField, TextField } from "@/components/ui/Field";
import { SocialButton } from "@/components/ui/SocialButton";
import { authPage as c } from "@/content/pages";
import { flushPending, signIn } from "@/lib/session";

/**
 * AuthForm — 로그인 · 회원가입 한 부품(mode로 바꿔요).
 * 순서(메모 145~151·164·165): 제목(title-lg) → 이메일·비밀번호 → 주 버튼 → 소셜 아이콘 버튼 3칸(카카오·구글·네이버, 각 서비스 가이드 색) →
 * 로그인: '회원가입 | 비밀번호 찾기'(가운데) / 회원가입: '이미 계정이 있나요? 로그인'.
 * 로그인 서버가 없어서, 칸 검사를 통과하면 이 브라우저에 예시 로그인 상태를 남기고 마이페이지(또는 ?next=)로 가요(lib/session).
 * 소셜 로그인 · 비밀번호 찾기는 아직 지원하지 않아 안내만 보여 줘요(role=status).
 * 12/01(팀 서비스): 회원가입은 '[필수] 이용약관 및 개인정보처리방침 동의' 체크가 있어야 가입할 수 있어요.
 */
type Mode = "login" | "signup";
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function AuthForm({ mode }: { mode: Mode }) {
  const t = c[mode];
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [agree, setAgree] = useState(false);
  const [err, setErr] = useState<{ email?: string; pw?: string; pw2?: string; agree?: string }>({});
  const [notice, setNotice] = useState("");
  const router = useRouter();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next: typeof err = {};
    if (!email.trim()) next.email = c.email.empty;
    else if (!EMAIL.test(email.trim())) next.email = c.email.invalid;
    if (!pw) next.pw = c.password.empty;
    else if (mode === "signup" && pw.length < 8) next.pw = c.password.short;
    if (mode === "signup" && !next.pw && pw2 !== pw) next.pw2 = c.confirm.mismatch;
    if (mode === "signup" && !agree) next.agree = c.agree.error;
    setErr(next);
    if (Object.keys(next).length > 0) return;
    signIn(email);
    flushPending(); // 편집 툴에서 저장하려다 로그인하러 왔다면 그 차트를 바로 저장
    const to = new URLSearchParams(window.location.search).get("next");
    router.push(to && to.startsWith("/") ? to : "/mypage");
  };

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
          onChange={(e) => setEmail(e.target.value)}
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
          onChange={(e) => setPw(e.target.value)}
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
            onChange={(e) => setPw2(e.target.value)}
            error={err.pw2}
          />
        )}
        {mode === "signup" && (
          <div>
            <label className="flex cursor-pointer items-center gap-3 text-body-md text-text-primary">
              <input
                type="checkbox"
                checked={agree}
                onChange={(e) => setAgree(e.target.checked)}
                aria-invalid={!!err.agree}
                aria-describedby={err.agree ? "signup-agree-error" : undefined}
                className="size-5 shrink-0 cursor-pointer accent-(--color-bg-brand)"
              />
              <span>
                <span className="font-semibold text-text-brand">{c.agree.required}</span>{" "}
                <Link href="/terms" className="underline underline-offset-2 hover:text-text-brand">
                  {c.agree.terms}
                </Link>
                {c.agree.and}
                <Link href="/privacy" className="underline underline-offset-2 hover:text-text-brand">
                  {c.agree.privacy}
                </Link>
                {c.agree.tail}
              </span>
            </label>
            {err.agree && (
              <p id="signup-agree-error" className="mt-1.5 text-body-sm text-status-error">
                {err.agree}
              </p>
            )}
          </div>
        )}
        <Button type="submit" size="lg" className="mt-1 w-full">
          {t.submit}
        </Button>
      </form>

      {/* 메모 150: 소셜 로그인은 로그인 버튼 아래 같은 너비의 아이콘 버튼 3칸 */}
      <div className="mt-4 grid grid-cols-3 gap-2">
        {c.social.map((s) => (
          <SocialButton key={s.key} kind={s.key} label={s.label} iconOnly onClick={() => setNotice(c.pendingSocial)} />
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
          <button type="button" onClick={() => setNotice(c.pendingFind)} className="font-semibold text-text-secondary hover:text-text-primary">
            {c.findPassword}
          </button>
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
