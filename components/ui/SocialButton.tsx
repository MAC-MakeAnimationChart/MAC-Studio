/**
 * SocialButton — 소셜 로그인 버튼. 색·기호는 각 서비스 로그인 버튼 가이드 그대로(로고처럼 예외):
 *  - 카카오: 노랑 바탕 + 검정 말풍선 · 검정 글자
 *  - 구글: 흰 바탕 + 회색 테두리 + 4색 G
 *  - 네이버: 초록 바탕 + 흰 N · 흰 글자
 * 크기·모서리는 MAC 버튼(높이 48, 모서리 12)과 같아요.
 * iconOnly: 기호만 가운데(로그인 버튼 아래 3칸, 메모 150). 글자는 aria-label로만 남겨요. 기호는 20px로 키워요(카카오 말풍선은 조금 더 — 메모 219).
 */
type Kind = "kakao" | "google" | "naver";

const STYLE: Record<Kind, string> = {
  kakao: "bg-(--color-kakao-bg) text-(--color-kakao-label)",
  google: "border border-(--color-google-border) bg-bg-primary text-(--color-google-label) hover:bg-bg-secondary",
  naver: "bg-(--color-naver-bg) text-text-on-brand",
};

function Mark({ kind }: { kind: Kind }) {
  if (kind === "kakao")
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden>
        <path fill="currentColor" d="M12 3.5c-5 0-9 3.15-9 7.04 0 2.5 1.66 4.7 4.17 5.95l-.86 3.14c-.08.28.24.5.48.34l3.72-2.47c.49.06.99.1 1.49.1 5 0 9-3.16 9-7.06S17 3.5 12 3.5Z" />
      </svg>
    );
  if (kind === "google")
    return (
      <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden>
        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
        <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
      </svg>
    );
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden>
      <path fill="currentColor" d="M16.27 12.85 7.38 0H0v24h7.73V11.16L16.62 24H24V0h-7.73v12.85Z" />
    </svg>
  );
}

export function SocialButton({ kind, label, onClick, iconOnly = false }: { kind: Kind; label: string; onClick?: () => void; iconOnly?: boolean }) {
  if (iconOnly)
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={label}
        title={label}
        className={`inline-flex h-(--control-lg) w-full items-center justify-center rounded-md transition-[filter,background-color] duration-200 hover:brightness-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 active:scale-[0.98] ${STYLE[kind]}`}
      >
        <span className={`inline-flex size-5 items-center justify-center ${kind === "kakao" ? "scale-125" : "scale-110"}`}>
          <Mark kind={kind} />
        </span>
      </button>
    );
  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative inline-flex h-(--control-lg) w-full items-center justify-center gap-2 rounded-md text-body-md font-semibold transition-[filter,background-color] duration-200 hover:brightness-[0.97] active:scale-[0.98] ${STYLE[kind]}`}
    >
      <span className="absolute left-4 inline-flex size-5 items-center justify-center">
        <Mark kind={kind} />
      </span>
      {label}
    </button>
  );
}
