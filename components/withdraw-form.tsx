"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/Button";
import { PasswordField } from "@/components/ui/Field";
import { authPage } from "@/content/pages";
import { isMock } from "@/lib/api-client";
import { logout, useUser } from "@/lib/auth";
import { getMe, withdraw, type AuthUser, type Provider } from "@/lib/auth-api";
import { PROVIDERS, startSocialLogin } from "@/lib/social-auth";

// Withdrawal. The backend keeps the account (and its email) for 3 months and blocks signing up again
// with that email in the meantime; the user must tick that they know. Email accounts confirm with
// their password; social accounts sign in with their provider again first (re-authentication).
export function WithdrawForm() {
  const router = useRouter();
  const user = useUser();
  const [me, setMe] = useState<AuthUser | null>(null);
  const [loaded, setLoaded] = useState(isMock);
  const [password, setPassword] = useState("");
  const [reauthed, setReauthed] = useState(false);
  const [ack, setAck] = useState(false);
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isMock) return;
    getMe()
      .then(setMe)
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  // the mock has no account details: behave like an email account
  const hasPassword = isMock || (me?.hasPassword ?? true);
  const provider = me?.providers[0]?.toLowerCase() as Provider | undefined;
  const providerName = PROVIDERS.find((p) => p.id === provider)?.name ?? "";

  const reauth = async () => {
    if (!provider) return;
    setBusy(true);
    setError("");
    const outcome = await startSocialLogin(
      provider,
      "/withdraw",
      "reauth",
    );
    setBusy(false);
    if (!outcome) return; // popup closed
    if (!outcome.ok) return setError(outcome.message);
    setReauthed(true);
  };

  const ready = ack && (hasPassword ? password.length > 0 : reauthed);

  const run = async () => {
    setAsking(false);
    setBusy(true);
    setError("");
    try {
      await withdraw(hasPassword ? password : undefined);
      setPassword("");
      logout();
      toast.success("탈퇴했어요. 그동안 이용해 주셔서 감사해요.");
      router.replace("/");
    } catch (e) {
      setBusy(false);
      setError(e instanceof Error ? e.message : "탈퇴하지 못했어요. 잠시 후 다시 시도해 주세요.");
    }
  };

  if (!user)
    return (
      <div className="w-full max-w-card-md">
        <h1 className="text-title-lg text-text-primary">회원 탈퇴</h1>
        <p className="mt-3 text-body-md text-text-secondary">
          로그인한 뒤에 탈퇴할 수 있어요.
        </p>
        <Button href="/login" size="lg" className="mt-10 w-full">
          로그인하러 가기
        </Button>
      </div>
    );

  return (
    <div className="w-full max-w-card-md">
      <h1 className="text-title-lg text-text-primary">회원 탈퇴</h1>
      <p className="mt-3 text-body-md text-text-secondary">{user}</p>
      <p className="mt-4 rounded-md bg-bg-secondary px-4 py-3 text-body-sm text-text-secondary">
        탈퇴하면 이 계정으로 로그인할 수 없어요.
        <br />
        계정 정보는 3개월 동안 보관되며, 그동안 같은 이메일로 다시 가입할 수 없어요.
      </p>

      {!loaded ? (
        <p role="status" className="mt-10 text-body-sm text-text-secondary">
          계정 정보를 확인하는 중…
        </p>
      ) : (
        <>
          <div className="mt-10 flex flex-col gap-5">
            {hasPassword ? (
              <PasswordField
                id="withdraw-pw"
                label="현재 비밀번호"
                showLabel={authPage.password.show}
                hideLabel={authPage.password.hide}
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError("");
                }}
              />
            ) : (
              <Button
                variant="secondary"
                size="lg"
                className="w-full"
                onClick={reauth}
                disabled={busy || reauthed || !provider}
              >
                {reauthed
                  ? `${providerName} 확인 완료`
                  : `${providerName} 계정으로 본인 확인`}
              </Button>
            )}
            <label className="flex cursor-pointer items-start gap-3 text-body-md text-text-primary">
              <input
                type="checkbox"
                checked={ack}
                onChange={(e) => setAck(e.target.checked)}
                className="mt-0.5 size-5 shrink-0 cursor-pointer accent-(--color-bg-brand)"
              />
              <span>
                탈퇴 후 3개월 동안 같은 이메일로 다시 가입할 수 없다는 점을
                확인했어요.
              </span>
            </label>
            {error && (
              <p role="alert" className="text-body-sm text-status-error">
                {error}
              </p>
            )}
            <Button
              variant="danger"
              size="lg"
              className="mt-1 w-full"
              onClick={() => setAsking(true)}
              disabled={busy || !ready}
            >
              {busy ? "처리 중…" : "탈퇴하기"}
            </Button>
          </div>
          <p className="mt-8 text-center text-body-sm">
            <Link
              href="/mypage"
              className="font-semibold text-text-secondary hover:text-text-primary"
            >
              마이페이지로 돌아가기
            </Link>
          </p>
        </>
      )}

      {asking && (
        <ConfirmDialog
          title="정말 탈퇴할까요?"
          confirmLabel="탈퇴"
          danger
          onConfirm={run}
          onCancel={() => setAsking(false)}
        >
          탈퇴하면 바로 로그아웃되고, 되돌릴 수 없어요.
        </ConfirmDialog>
      )}
    </div>
  );
}
