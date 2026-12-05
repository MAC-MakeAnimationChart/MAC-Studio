"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/Field";
import { PROVIDERS } from "@/lib/social-auth";
import type { Provider } from "@/lib/auth-api";

// A stand-in for the Kakao / Google / Naver login page, used while no real client ID is configured.
// It does what the real page ends with: send the browser back to the callback address with a
// `code` and the `state` it was given (or `error=access_denied` if the user cancels).
const toBase64Url = (text: string) =>
  btoa(unescape(encodeURIComponent(text)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

const subscribeNever = () => () => {};

export function MockProvider({ provider }: { provider: Provider }) {
  const name = PROVIDERS.find((p) => p.id === provider)?.name ?? provider;
  const [email, setEmail] = useState(`demo-${provider}@example.com`);
  const [nick, setNick] = useState("데모 사용자");
  // the address bar is read through an external-store subscription (empty while prerendering)
  const search = useSyncExternalStore(
    subscribeNever,
    () => window.location.search,
    () => "",
  );
  const target = useMemo(() => {
    const q = new URLSearchParams(search);
    const redirect = q.get("redirect_uri") ?? "";
    const state = q.get("state") ?? "";
    // only ever go back to this site's own callback, never to an address from the URL
    return state &&
      redirect.startsWith(`${window.location.origin}/auth/callback/`)
      ? { redirect, state }
      : null;
  }, [search]);
  const invalid = search !== "" && target === null;

  const go = (params: Record<string, string>) => {
    if (!target) return;
    const url = new URL(target.redirect);
    for (const [k, v] of Object.entries({ ...params, state: target.state }))
      url.searchParams.set(k, v);
    window.location.assign(url.toString());
  };

  const approve = () => {
    const trimmed = email.trim();
    const profile = {
      id: toBase64Url(trimmed || nick),
      email: trimmed || null, // Kakao may not share an email: leave it empty to try that case
      name: nick.trim() || "이름 없음",
    };
    go({ code: `mock.${toBase64Url(JSON.stringify(profile))}` });
  };

  // Opens in the login popup, so no site header: one centered column.
  return (
    <main className="flex min-h-dvh items-center justify-center bg-bg-primary px-5 py-10">
      <div className="w-full max-w-card-md">
        <p
          role="note"
          className="rounded-md bg-bg-warning-subtle px-4 py-3 text-body-sm text-text-warning"
        >
          개발용 가짜 화면이에요. 실제 {name} 로그인이 아니고, 아래에 적은
          값으로 로그인한 것처럼 동작해요. (서버·로그인 키 연결 전에만 나와요)
        </p>
        <h1 className="mt-6 text-title-lg text-text-primary">
          {name} 로그인 (데모)
        </h1>
        {invalid ? (
          <p role="alert" className="mt-6 text-body-md text-status-error">
            잘못된 요청이에요.
          </p>
        ) : (
          <div className="mt-10 flex flex-col gap-5">
            <TextField
              id="mock-email"
              label="이메일 (비우면 이메일 없는 계정)"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <TextField
              id="mock-name"
              label="이름"
              value={nick}
              onChange={(e) => setNick(e.target.value)}
            />
            <div className="mt-1 grid grid-cols-2 gap-2">
              <Button
                variant="secondary"
                size="lg"
                className="w-full"
                onClick={() => go({ error: "access_denied" })}
              >
                취소
              </Button>
              <Button
                size="lg"
                className="w-full"
                onClick={approve}
                disabled={!target}
              >
                동의하고 계속
              </Button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
