import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { SYMBOL, WORDMARK } from "@/components/brand/logo";

// The picture shown when a link to the site is shared (KakaoTalk, Slack, X, search previews): 1200x630.
// It is drawn once at build time. Text uses the site's own font, Pretendard (SIL OFL), read from the npm package.
export const alt = "MAC Studio – 차트는 쉽게 만들고, 편집은 원하는 대로";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Read once, at module scope (not inside the function): reading a file inside it counts as uncached
// data, which makes Next.js draw the picture for every request instead of once at build time.
const regular = await readFile(
  join(
    process.cwd(),
    "node_modules/pretendard/dist/public/static/Pretendard-Regular.otf",
  ),
);
const bold = await readFile(
  join(
    process.cwd(),
    "node_modules/pretendard/dist/public/static/Pretendard-Bold.otf",
  ),
);

const toUri = (svg: string) =>
  `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;

// Official logo (components/brand/logo.tsx) with its original gradient values, drawn as a standalone SVG.
const logoSrc = toUri(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 401 106" width="401" height="106">` +
    `<defs><linearGradient id="band" x1="-0.93" y1="103.48" x2="135.38" y2="1.25" gradientUnits="userSpaceOnUse"><stop stop-color="#0B015E"/><stop offset="0.4" stop-color="#3912BF"/><stop offset="1" stop-color="#5803FC"/></linearGradient>` +
    `<linearGradient id="bar" x1="-23.24" y1="120.21" x2="162.65" y2="-19.2" gradientUnits="userSpaceOnUse"><stop stop-color="#F0EAFC"/><stop offset="0.35" stop-color="#B598FC"/><stop offset="1" stop-color="#5803FC"/></linearGradient></defs>` +
    SYMBOL.map((p) => `<path d="${p.d}" fill="url(#${p.g})"/>`).join("") +
    `<path d="${WORDMARK}" fill="#060115"/><rect x="384.213" y="88.5818" width="16.1455" height="16.1455" fill="#9441D8"/></svg>`,
);

// Illustration of a chart card (violet bars + a blue line, the site's chart colors).
const bars = [150, 105, 190, 235, 170];
const points = [
  [71, 170],
  [145, 205],
  [219, 120],
  [293, 78],
  [367, 128],
];
const cardSrc = toUri(
  `<svg xmlns="http://www.w3.org/2000/svg" width="440" height="330" viewBox="0 0 440 330">` +
    `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b583f2"/><stop offset="1" stop-color="#7f36c8"/></linearGradient></defs>` +
    `<rect width="440" height="330" rx="28" fill="#fff"/>` +
    `<rect x="30" y="30" width="120" height="16" rx="8" fill="#e6d6fa"/><rect x="30" y="56" width="200" height="12" rx="6" fill="#f5effc"/>` +
    [0, 1, 2, 3]
      .map((i) => `<line x1="30" x2="410" y1="${100 + i * 50}" y2="${100 + i * 50}" stroke="#efeaf7" stroke-width="2"/>`)
      .join("") +
    bars
      .map((b, i) => `<rect x="${48 + i * 74}" y="${290 - b}" width="46" height="${b}" rx="10" fill="${i === 3 ? "url(#g)" : "#d0b5f5"}"/>`)
      .join("") +
    `<polyline points="${points.map((p) => p.join(",")).join(" ")}" fill="none" stroke="#2f66f5" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>` +
    points.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#fff" stroke="#2f66f5" stroke-width="4"/>`).join("") +
    `</svg>`,
);

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        background: "linear-gradient(135deg, #f5effc 0%, #e6d6fa 100%)",
        fontFamily: "Pretendard",
        color: "#060115",
      }}
    >
      <div
        style={{
          position: "absolute",
          right: -120,
          top: -160,
          width: 560,
          height: 560,
          borderRadius: 280,
          background: "#d0b5f5",
          opacity: 0.5,
          display: "flex",
        }}
      />
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "70px 0 70px 80px",
          width: 700,
        }}
      >
        <div style={{ display: "flex", alignItems: "center" }}>
          <img src={logoSrc} width={188} height={50} alt="" />
          <div
            style={{
              display: "flex",
              marginLeft: 14,
              padding: "6px 16px",
              borderRadius: 999,
              background: "#9441d8",
              color: "#fff",
              fontSize: 24,
              fontWeight: 700,
            }}
          >
            Studio
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: 72,
              fontWeight: 700,
              lineHeight: 1.25,
              letterSpacing: -3,
            }}
          >
            <span>차트는 쉽게 만들고,</span>
            <span>편집은 원하는 대로.</span>
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 28,
              fontSize: 28,
              fontWeight: 400,
              color: "#372f51",
            }}
          >
            CSV·엑셀 → 차트 선택 → 직접 편집 → 다운로드
          </div>
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 24,
            fontWeight: 700,
            color: "#7f36c8",
          }}
        >
          회원가입 없이 무료
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          right: 70,
          top: 150,
          display: "flex",
          borderRadius: 28,
          boxShadow: "0 30px 60px rgba(79,31,138,0.25)",
        }}
      >
        <img src={cardSrc} width={440} height={330} alt="" />
      </div>
    </div>,
    {
      ...size,
      fonts: [
        { name: "Pretendard", data: regular, weight: 400, style: "normal" },
        { name: "Pretendard", data: bold, weight: 700, style: "normal" },
      ],
    },
  );
}
