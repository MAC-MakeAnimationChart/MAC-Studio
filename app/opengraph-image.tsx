import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { SITE_NAME } from "@/lib/seo";

// The picture shown when a link to the site is shared (KakaoTalk, Slack, X, search previews): 1200x630.
// It is drawn once at build time. Text uses the site's own font, Pretendard (SIL OFL), read from the npm package.
export const alt = "MAC Studio – 차트는 쉽게 만들고, 편집은 원하는 대로";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Read once, at module scope (not inside the function): reading a file inside it counts as uncached
// data, which makes Next.js draw the picture for every request instead of once at build time.
const light = await readFile(
  join(
    process.cwd(),
    "node_modules/pretendard/dist/public/static/Pretendard-Light.otf",
  ),
);
const bold = await readFile(
  join(
    process.cwd(),
    "node_modules/pretendard/dist/public/static/Pretendard-Bold.otf",
  ),
);
const logo = await readFile(
  join(process.cwd(), "public/logo-mark.png"),
  "base64",
);
const logoSrc = `data:image/png;base64,${logo}`;

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 90px",
        background:
          "linear-gradient(135deg, #060115 0%, #9441D8 58%, #B583F2 100%)",
        color: "#FFFFFF",
        fontFamily: "Pretendard",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div
          style={{
            display: "flex",
            fontSize: 40,
            fontWeight: 700,
            letterSpacing: -1,
            opacity: 0.9,
          }}
        >
          {SITE_NAME}
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            marginTop: 28,
            fontSize: 84,
            fontWeight: 300,
            lineHeight: 1.2,
            letterSpacing: -3,
          }}
        >
          <span>차트는 쉽게 만들고,</span>
          <span>편집은 원하는 대로.</span>
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 36,
            fontSize: 30,
            fontWeight: 300,
            opacity: 0.85,
          }}
        >
          CSV·엑셀 → 차트 선택 → 직접 편집 → 다운로드
        </div>
      </div>
      <img src={logoSrc} width={260} height={245} alt="" />
    </div>,
    {
      ...size,
      fonts: [
        { name: "Pretendard", data: light, weight: 300, style: "normal" },
        { name: "Pretendard", data: bold, weight: 700, style: "normal" },
      ],
    },
  );
}
