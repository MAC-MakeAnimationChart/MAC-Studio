/**
 * Spinner — 역할: 기다리는 중 표시(소셜 로그인 처리 중처럼 끝날 때까지 다른 행동이 없을 때)
 * - 색: 바탕 고리 = border-default, 도는 부분 = bg-brand. 크기 = 아이콘·컨트롤 크기 토큰.
 * - 옆에 '…하는 중' 글이 있으면 그 글이 상태를 알려요(이 원은 aria-hidden). 글이 없을 때만 label을 넘겨요.
 * - 움직임 줄이기 설정이면 돌지 않고 고리만 보여요(motion-reduce).
 * MAC-Studio에서 추가(12/05) — 디자이너 원본(mac-web)에는 아직 없는 부품이에요.
 */
type Size = "sm" | "md" | "lg";

const sizes: Record<Size, string> = {
  sm: "size-(--icon-md) border-2", // 20 — 버튼 안
  md: "size-(--icon-lg) border-2", // 24 — 글 옆
  lg: "size-(--control-sm) border-2", // 32 — 화면 가운데
};

export function Spinner({ size = "md", label, className = "" }: { size?: Size; label?: string; className?: string }) {
  const ring = <span aria-hidden className={`block animate-spin rounded-pill motion-reduce:animate-none border-border-default border-t-bg-brand ${sizes[size]} ${className}`} />;
  if (!label) return ring;
  return (
    <span role="status" className="inline-flex">
      {ring}
      <span className="sr-only">{label}</span>
    </span>
  );
}
