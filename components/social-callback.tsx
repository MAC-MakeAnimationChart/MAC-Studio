"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { ApiError, isMock } from "@/lib/api-client";
import {
  restoreSession,
  socialLogin,
  socialReauth,
  socialSignup,
  userKey,
  type Provider,
} from "@/lib/auth-api";
import { login } from "@/lib/auth";
import { flushPending } from "@/lib/session";
import {
  PROVIDERS,
  SOCIAL_MESSAGE,
  takePending,
  type Pending,
  type SocialMessage,
  type SocialOutcome,
} from "@/lib/social-auth";

// The page the provider sends the user back to (inside the popup). It exchanges the code through
// the backend, asks for the terms if this is a first login, then reports to the window that opened
// it. Without an opener (popup blocked, so the whole page was used) it logs in and moves on itself.
type Step =
  | { kind: "working" }
  | { kind: "terms"; pending: Pending } // new identity: no account exists until the terms are accepted
  | { kind: "error"; message: string };

const fail = (code: string, message: string): SocialOutcome => ({
  ok: false,
  code,
  message,
});

export function SocialCallback({ provider }: { provider: Provider }) {
  const router = useRouter();
  const [step, setStep] = useState<Step>({ kind: "working" });
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [agreePrivacy, setAgreePrivacy] = useState(false);
  const [busy, setBusy] = useState(false);
  const started = useRef(false);
  const name = PROVIDERS.find((p) => p.id === provider)?.name ?? provider;

  // Reports the result to the opener, or finishes here when this page is the whole window.
  const report = (pending: Pending, outcome: SocialOutcome) => {
    if (window.opener) {
      const msg: SocialMessage = {
        type: SOCIAL_MESSAGE,
        state: pending.state,
        outcome,
      };
      window.opener.postMessage(msg, window.location.origin);
      window.close();
      // a window the script did not open cannot be closed; say so instead of leaving a blank page
      setTimeout(
        () =>
          setStep({
            kind: "error",
            message: outcome.ok
              ? "로그인했어요. 이 창을 닫아 주세요."
              : outcome.message,
          }),
        300,
      );
      return;
    }
    if (outcome.ok) {
      if ("user" in outcome) login(userKey(outcome.user));
      flushPending(); // QA S-10: 로그인하러 오기 전에 만들던 차트를 이 경로에서도 저장해요
      router.replace(pending.returnTo || "/mypage");
    } else setStep({ kind: "error", message: outcome.message });
  };

  useEffect(() => {
    if (started.current) return; // React runs effects twice in development; a code works once
    started.current = true;
    const params = new URLSearchParams(window.location.search);
    const pending = takePending(params.get("state"));
    const stop = (code: string, message: string) => {
      if (pending) report(pending, fail(code, message));
      else setStep({ kind: "error", message });
    };
    if (!pending || pending.provider !== provider)
      return stop(
        "INVALID_STATE",
        "로그인 요청이 만료됐거나 올바르지 않아요. 처음부터 다시 시도해 주세요.",
      );
    const code = params.get("code");
    if (params.get("error") || !code)
      return stop("ACCESS_DENIED", `${name} 로그인을 취소했어요.`);

    const request = {
      provider,
      code,
      codeVerifier: pending.verifier,
      state: pending.state,
      redirectUri: pending.redirectUri,
    };
    const onError = (e: unknown) =>
      stop(
        e instanceof ApiError ? e.code : "UNKNOWN",
        e instanceof Error ? e.message : "로그인하지 못했어요.",
      );

    if (pending.purpose === "reauth") {
      // withdrawal check: this window has no access token yet (it is a popup), so get one first
      restoreSession()
        .then((r) => {
          if (!isMock && r.kind !== "user")
            throw new ApiError("UNAUTHORIZED", "로그인이 필요해요.", 401);
          return socialReauth(request);
        })
        .then(() => report(pending, { ok: true, reauth: true }))
        .catch(onError);
      return;
    }

    socialLogin(request)
      .then((res) => {
        if (res.kind === "signup") setStep({ kind: "terms", pending });
        else report(pending, { ok: true, user: res.user, isNewUser: false });
      })
      .catch(onError);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs once on arrival
  }, []);

  const accept = async () => {
    if (step.kind !== "terms") return;
    setBusy(true);
    try {
      // creates the account (the backend finds the pending identity through its signup cookie)
      const user = await socialSignup();
      report(step.pending, { ok: true, user, isNewUser: true });
    } catch (e) {
      setBusy(false);
      setStep({
        kind: "error",
        message: e instanceof Error ? e.message : "가입하지 못했어요.",
      });
    }
  };

  const decline = () => {
    if (step.kind !== "terms") return;
    report(
      step.pending,
      fail("TERMS_DECLINED", "약관에 동의해야 가입할 수 있어요."),
    );
  };

  // same checkbox row as the sign-up terms agreement (components/page/AuthForm)
  const checkRow =
    "flex cursor-pointer items-center gap-3 text-body-md text-text-primary";
  const check = "size-5 shrink-0 cursor-pointer accent-(--color-bg-brand)";
  const linkCls = "underline underline-offset-2 hover:text-text-brand";

  // Usually a popup, so no site header: one centered column.
  return (
    <main className="flex min-h-dvh items-center justify-center bg-bg-primary px-5 py-10">
      <div className="w-full max-w-card-md">
        {step.kind === "working" && (
          <div role="status" className="flex flex-col items-center text-center">
            <Spinner size="lg" />
            <p className="mt-6 text-title-sm text-text-primary">
              {name} 로그인 중…
            </p>
            <p className="mt-2 text-body-md text-text-secondary">
              잠시만 기다려 주세요.
            </p>
          </div>
        )}

        {step.kind === "terms" && (
          <div>
            <h1 className="text-title-lg text-text-primary">
              약관에 동의해 주세요
            </h1>
            <p className="mt-3 text-body-md text-text-secondary">
              {name} 계정으로 가입하려면 아래 약관에 동의해 주세요.
            </p>
            <div className="mt-10 flex flex-col gap-4">
              <label className={checkRow}>
                <input
                  type="checkbox"
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  className={check}
                />
                <span>
                  <span className="font-semibold text-text-brand">[필수]</span>{" "}
                  <Link href="/terms" target="_blank" className={linkCls}>
                    이용약관
                  </Link>
                  {" "}동의
                </span>
              </label>
              <label className={checkRow}>
                <input
                  type="checkbox"
                  checked={agreePrivacy}
                  onChange={(e) => setAgreePrivacy(e.target.checked)}
                  className={check}
                />
                <span>
                  <span className="font-semibold text-text-brand">[필수]</span>{" "}
                  <Link href="/privacy" target="_blank" className={linkCls}>
                    개인정보처리방침
                  </Link>
                  {" "}동의
                </span>
              </label>
            </div>
            <div className="mt-10 grid grid-cols-2 gap-2">
              <Button
                variant="secondary"
                size="lg"
                className="w-full"
                onClick={decline}
                disabled={busy}
              >
                취소
              </Button>
              <Button
                size="lg"
                className="w-full"
                onClick={accept}
                disabled={busy || !agreeTerms || !agreePrivacy}
              >
                {busy ? "처리 중…" : "동의하고 시작하기"}
              </Button>
            </div>
          </div>
        )}

        {step.kind === "error" && (
          <div className="flex flex-col items-center text-center">
            <p role="alert" className="text-title-sm text-text-primary">
              {step.message}
            </p>
            <Button
              variant="secondary"
              size="lg"
              className="mt-8 w-full"
              onClick={() =>
                window.opener ? window.close() : router.replace("/")
              }
            >
              {window.opener ? "창 닫기" : "홈으로"}
            </Button>
          </div>
        )}
      </div>
    </main>
  );
}
