import { useId } from "react";

/**
 * 공식 로고 (MAC 대문자 로고 가이드라인 2026-12-11 수정본, 01_Logo/SVG)
 * - variant "lockup": 심볼 + 대문자 워드마크 "MAC" + 포인트 사각형 (12/11 대문자 로고 가이드라인)
 * - variant "symbol": 심볼만 (앱 아이콘·좁은 곳 전용)
 * color
 * - "color": 밝은 배경 — Rising 그라데이션 심볼 + night 글자 + Rise Violet(#5803FC) 포인트
 * - "dark": 어두운 배경 — Rising 심볼 + 흰 글자 + violet 포인트
 * - "white": 사진·바이올렛 배경 — 전부 흰색
 */
type Props = {
  variant?: "lockup" | "symbol";
  color?: "color" | "dark" | "white";
  className?: string;
  title?: string;
};

export const SYMBOL = [
  { d: "M98.6379 104.727C97.1162 104.727 95.7775 103.722 95.3536 102.26L91.3997 88.6288L126.421 3.8728L134.155 101.036C134.313 103.026 132.741 104.727 130.746 104.727H98.6379Z", g: "band" },
  { d: "M71.657 37.5373L86.1774 2.12238C86.7038 0.838501 87.9539 0 89.3415 0H123.067C125.499 0 127.153 2.46686 126.231 4.71694L88.6912 96.2765L71.657 37.5373Z", g: "bar" },
  { d: "M54.5285 104.727C53.0068 104.727 51.6681 103.722 51.2442 102.26L47.2898 88.6272L70.8513 31.9783L88.9413 95.6653L86.0968 102.605C85.5705 103.889 84.3204 104.727 82.9327 104.727H54.5285Z", g: "band" },
  { d: "M5.09796 104.727C2.66611 104.727 1.01138 102.26 1.93389 100.01L30.6143 30.0568C31.1407 28.7729 32.3907 27.9343 33.7783 27.9343H67.5037C69.9356 27.9343 71.5903 30.4012 70.6678 32.6512L41.9874 102.605C41.461 103.889 40.211 104.727 38.8233 104.727H5.09796Z", g: "bar" },
] as const;

// exported as before (the earlier footer, components/site-footer.tsx, reads it)
export const WORDMARK =
  "M238.813 28.22V105H223.413V55.06L202.843 105H191.183L170.503 55.06V105H155.103V28.22H172.593L197.013 85.31L221.433 28.22H238.813ZM294.519 90.37H263.939L258.879 105H242.709L270.319 28.11H288.249L315.859 105H299.579L294.519 90.37ZM290.339 78.05L279.229 45.93L268.119 78.05H290.339ZM315.839 66.5C315.839 58.9467 317.526 52.2 320.899 46.26C324.346 40.2467 329.002 35.59 334.869 32.29C340.809 28.9167 347.446 27.23 354.779 27.23C363.359 27.23 370.876 29.43 377.329 33.83C383.782 38.23 388.292 44.3167 390.859 52.09H373.149C371.389 48.4233 368.896 45.6733 365.669 43.84C362.516 42.0067 358.849 41.09 354.669 41.09C350.196 41.09 346.199 42.1533 342.679 44.28C339.232 46.3333 336.519 49.2667 334.539 53.08C332.632 56.8933 331.679 61.3667 331.679 66.5C331.679 71.56 332.632 76.0333 334.539 79.92C336.519 83.7333 339.232 86.7033 342.679 88.83C346.199 90.8833 350.196 91.91 354.669 91.91C358.849 91.91 362.516 90.9933 365.669 89.16C368.896 87.2533 371.389 84.4667 373.149 80.8H390.859C388.292 88.6467 383.782 94.77 377.329 99.17C370.949 103.497 363.432 105.66 354.779 105.66C347.446 105.66 340.809 104.01 334.869 100.71C329.002 97.3367 324.346 92.68 320.899 86.74C317.526 80.8 315.839 74.0533 315.839 66.5Z";

export function Logo({ variant = "lockup", color = "color", className, title = "MAC" }: Props) {
  const id = useId().replace(/:/g, "");
  const white = color === "white";
  const word = color === "color" ? "var(--color-text-primary)" : "#ffffff"; // 밤 모드에서는 흰 글자로
  const point = white ? "#ffffff" : "var(--color-logo-point)";
  const viewBox = variant === "symbol" ? "0 0 136 106" : "0 0 415 106";

  return (
    <svg viewBox={viewBox} className={className} role="img" aria-label={title} xmlns="http://www.w3.org/2000/svg">
      {!white && (
        <defs>
          <linearGradient id={`${id}band`} x1="-0.93" y1="103.48" x2="135.38" y2="1.25" gradientUnits="userSpaceOnUse">
            <stop stopColor="#0B015E" />
            <stop offset="0.4" stopColor="#3912BF" />
            <stop offset="1" stopColor="#5803FC" />
          </linearGradient>
          <linearGradient id={`${id}bar`} x1="-23.24" y1="120.21" x2="162.65" y2="-19.2" gradientUnits="userSpaceOnUse">
            <stop stopColor="#F0EAFC" />
            <stop offset="0.35" stopColor="#B598FC" />
            <stop offset="1" stopColor="#5803FC" />
          </linearGradient>
        </defs>
      )}
      {SYMBOL.map((p, i) => (
        <path key={i} d={p.d} fill={white ? "#ffffff" : `url(#${id}${p.g})`} />
      ))}
      {variant === "lockup" && (
        <>
          <path d={WORDMARK} fill={word} />
          <rect x="398" y="88.5818" width="16.1455" height="16.1455" fill={point} />
        </>
      )}
    </svg>
  );
}
