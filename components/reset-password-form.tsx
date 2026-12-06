"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { PasswordField, TextField } from "@/components/ui/Field";
import { authPage } from "@/content/pages";
import { isMock } from "@/lib/api-client";
import {
  MOCK_RESET_CODE,
  resetPassword,
  sendEmailCode,
  verifyEmailCode,
} from "@/lib/auth-api";

const CODE_LENGTH = 6;
const textAction =
  "font-semibold text-text-secondary hover:text-text-primary disabled:text-text-disabled";

// Forgot password: email -> emailed code -> new password. The server hides whether the email has an
// account, so "code sent" is shown either way. Afterwards the user logs in with the new password.
export function ResetPasswordForm() {
  const router = useRouter();
  const [step, setStep] = useState<"email" | "code" | "password">("email");
  const [email, setEmail] = useState("");
  const [challengeId, setChallengeId] = useState("");
  const [code, setCode] = useState("");
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const normalized = email.trim().toLowerCase();
  const fail = (e: unknown, fallback: string) =>
    setError(e instanceof Error && e.message ? e.message : fallback);

  const send = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(normalized))
      return setError(authPage.email.invalid);
    setBusy(true);
    setError("");
    try {
      const r = await sendEmailCode(normalized, "password_reset");
      setChallengeId(r.challengeId);
      setCode("");
      setStep("code");
    } catch (err) {
      fail(err, "인증코드를 보내지 못했어요.");
    } finally {
      setBusy(false);
    }
  };

  const verify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (code.length !== CODE_LENGTH)
      return setError(`${CODE_LENGTH}자리 숫자를 입력해 주세요.`);
    setBusy(true);
    setError("");
    try {
      const r = await verifyEmailCode(challengeId, code);
      setToken(r.verificationToken);
      setStep("password");
    } catch (err) {
      fail(err, "인증하지 못했어요.");
    } finally {
      setBusy(false);
    }
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) return setError("비밀번호는 8자 이상이어야 해요.");
    if (password !== confirm) return setError(authPage.confirm.mismatch);
    setBusy(true);
    setError("");
    try {
      await resetPassword(normalized, token, password);
      // drop the proof and passwords from memory, then back to login
      setToken("");
      setPassword("");
      setConfirm("");
      toast.success("비밀번호를 변경했어요. 새 비밀번호로 로그인해 주세요.");
      router.push("/login");
    } catch (err) {
      fail(err, "비밀번호를 변경하지 못했어요. 처음부터 다시 시도해 주세요.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="w-full max-w-card-md">
      <h1 className="text-title-lg text-text-primary">비밀번호 재설정</h1>

      {step === "email" && (
        <>
          <p className="mt-3 text-body-md text-text-secondary">
            가입한 이메일 주소를 입력하면 인증코드를 보내 드려요.
            <br />
            소셜 로그인 계정은 비밀번호를 재설정할 수 없어요.
          </p>
          <form noValidate onSubmit={send} className="mt-10 flex flex-col gap-5">
            <TextField
              id="reset-email"
              label={authPage.email.label}
              placeholder={authPage.email.placeholder}
              autoFocus
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                // 형식이 맞아지면 경고와 빨간 테두리를 바로 지워요
                if (error && /^\S+@\S+\.\S+$/.test(e.target.value.trim())) setError("");
              }}
              error={error}
            />
            <Button type="submit" size="lg" className="mt-1 w-full" disabled={busy}>
              {busy ? "보내는 중…" : "인증코드 받기"}
            </Button>
          </form>
        </>
      )}

      {step === "code" && (
        <>
          <p className="mt-3 text-body-md text-text-secondary">
            {"입력한 이메일: "}
            <b className="font-semibold text-text-primary">{normalized}</b>
            <br />
            가입한 이메일 주소라면 인증코드가 도착해요.
          </p>
          {isMock && (
            <p
              role="note"
              className="mt-4 rounded-md bg-bg-secondary px-4 py-3 text-body-sm text-text-secondary"
            >
              데모 안내: 서버가 없어서 코드는 {MOCK_RESET_CODE}예요.
            </p>
          )}
          <form noValidate onSubmit={verify} className="mt-10 flex flex-col gap-5">
            <TextField
              id="reset-code"
              label={authPage.code.label}
              autoFocus
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={CODE_LENGTH}
              placeholder={"0".repeat(CODE_LENGTH)}
              value={code}
              onChange={(e) => {
                setCode(e.target.value.replace(/\D/g, "").slice(0, CODE_LENGTH));
                setError("");
              }}
              error={error}
            />
            <div className="flex justify-end text-body-sm">
              <button
                type="button"
                onClick={() => send()}
                disabled={busy}
                className={textAction}
              >
                코드 다시 받기
              </button>
            </div>
            <Button
              type="submit"
              size="lg"
              className="mt-1 w-full"
              disabled={busy || code.length !== CODE_LENGTH}
            >
              {busy ? "확인 중…" : "인증하기"}
            </Button>
          </form>
        </>
      )}

      {step === "password" && (
        <>
          <p className="mt-3 text-body-md text-text-secondary">
            새 비밀번호를 정해 주세요. 바꾸면 다른 기기에서는 다시 로그인해야 해요.
          </p>
          <form noValidate onSubmit={save} className="mt-10 flex flex-col gap-5">
            <PasswordField
              id="reset-pw"
              label="새 비밀번호"
              showLabel={authPage.password.show}
              hideLabel={authPage.password.hide}
              autoFocus
              autoComplete="new-password"
              placeholder="새 비밀번호 8자 이상 입력"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error && e.target.value.length >= 8 && e.target.value === confirm) setError("");
              }}
            />
            <PasswordField
              id="reset-pw2"
              label="새 비밀번호 확인"
              placeholder="새 비밀번호 다시 입력"
              showLabel={authPage.password.show}
              hideLabel={authPage.password.hide}
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => {
                setConfirm(e.target.value);
                if (error && password.length >= 8 && e.target.value === password) setError("");
              }}
            />
            {/* covers both fields and server errors */}
            {error && (
              <p role="alert" className="text-body-sm text-status-error">
                {error}
              </p>
            )}
            <Button type="submit" size="lg" className="mt-1 w-full" disabled={busy}>
              {busy ? "변경 중…" : "비밀번호 변경하기"}
            </Button>
          </form>
        </>
      )}

      <p className="mt-8 text-center text-body-sm">
        <Link href="/login" className={textAction}>
          로그인으로 돌아가기
        </Link>
      </p>
    </div>
  );
}
