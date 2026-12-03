// Draws the MAC Studio architecture diagram (hand-drawn look) as SVG inside an HTML page,
// then screenshots it with headless Chrome into mac-studio-architecture.png.
//   node docs/design/architecture/build-architecture.mjs
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const here = import.meta.dirname;
const root = path.resolve(here, "../../..");
const W = 1800;
const H = 1120;

// PALETTE=cj uses the colours sampled from the CJ MEZZOMEDIA logo (blue / orange / red + black)
const CJ = process.env.PALETTE === "cj";
const C = CJ
  ? { green: "#8a8f98", blue: "#006ecd", orange: "#ff9700", red: "#ee151e", purple: "#222222", teal: "#4aa3e8", ink: "#111111", sub: "#6b6f78" }
  : { green: "#43aa77", blue: "#2f66f5", orange: "#f08a24", red: "#d64545", purple: "#8b4fd8", teal: "#1f9bb0", ink: "#0c1b4c", sub: "#6b7490" };
const shapes = [];
const texts = [];

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const text = (x, y, s, { size = 16, weight = 400, fill = C.ink, anchor = "middle" } = {}) =>
  texts.push(`<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}">${esc(s)}</text>`);

const group = (x, y, w, h, title, color = "#4b5675", dash = "10 7") => {
  shapes.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" fill="none" stroke="${color}" stroke-width="2" stroke-dasharray="${dash}"/>`);
  text(x + w / 2, y + 34, title, { size: 19, weight: 700 });
};

// card with a coloured outline, a bold title and up to three grey lines
const card = (x, y, w, h, color, title, lines = [], fill = "#fff") => {
  shapes.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${fill}" stroke="${color}" stroke-width="2.6"/>`);
  shapes.push(`<circle cx="${x + 15}" cy="${y + 14}" r="3.5" fill="${color}"/><circle cx="${x + 28}" cy="${y + 14}" r="3.5" fill="${color}" opacity=".6"/><circle cx="${x + 41}" cy="${y + 14}" r="3.5" fill="${color}" opacity=".3"/>`);
  const top = y + 38 + (lines.length ? 0 : 12);
  text(x + w / 2, top + 8, title, { size: 17, weight: 700 });
  lines.forEach((l, i) => text(x + w / 2, top + 32 + i * 19, l, { size: 13, fill: C.sub }));
};

// arrow along a quadratic curve from (x1,y1) to (x2,y2) bending through control point (cx,cy)
const arrow = (x1, y1, cx, cy, x2, y2, label, lx, ly) => {
  shapes.push(`<path d="M${x1},${y1} Q${cx},${cy} ${x2},${y2}" fill="none" stroke="${C.ink}" stroke-width="2.2" marker-end="url(#head)"/>`);
  if (label) {
    const w = label.length * 12.5 + 20;
    texts.push(`<rect x="${lx - w / 2}" y="${ly - 17}" width="${w}" height="26" rx="6" fill="#fff"/>`);
    text(lx, ly + 1, label, { size: 13, weight: 700, fill: C.blue });
  }
};

// --- small icons -----------------------------------------------------------------------------
const icons = {
  person: (x, y) => shapes.push(`<g stroke="${C.blue}" stroke-width="3" fill="none"><circle cx="${x}" cy="${y - 14}" r="14"/><path d="M${x - 30},${y + 38} Q${x - 30},${y + 8} ${x},${y + 8} Q${x + 30},${y + 8} ${x + 30},${y + 38} Z"/></g>`),
  db: (x, y, c) => shapes.push(`<g stroke="${c}" stroke-width="2.6" fill="#fff"><ellipse cx="${x}" cy="${y - 20}" rx="24" ry="8"/><path d="M${x - 24},${y - 20} V${y + 14} Q${x},${y + 30} ${x + 24},${y + 14} V${y - 20}"/><path d="M${x - 24},${y - 4} Q${x},${y + 12} ${x + 24},${y - 4}" fill="none"/></g>`),
  bucket: (x, y, c) => shapes.push(`<g stroke="${c}" stroke-width="2.6" fill="#fff"><ellipse cx="${x}" cy="${y - 18}" rx="26" ry="8"/><path d="M${x - 26},${y - 18} L${x - 18},${y + 22} Q${x},${y + 32} ${x + 18},${y + 22} L${x + 26},${y - 18}"/></g>`),
  key: (x, y, c) => shapes.push(`<g stroke="${c}" stroke-width="2.8" fill="none"><circle cx="${x - 12}" cy="${y - 4}" r="10"/><path d="M${x - 2},${y - 4} H${x + 26} M${x + 18},${y - 4} V${y + 6} M${x + 26},${y - 4} V${y + 4}"/></g>`),
  cloud: (x, y, c) => shapes.push(`<path d="M${x - 26},${y + 10} Q${x - 36},${y - 8} ${x - 14},${y - 10} Q${x - 8},${y - 28} ${x + 10},${y - 18} Q${x + 34},${y - 20} ${x + 30},${y + 2} Q${x + 36},${y + 12} ${x + 22},${y + 12} Z" stroke="${c}" stroke-width="2.6" fill="#fff"/>`),
  pulse: (x, y, c) => shapes.push(`<path d="M${x - 28},${y} H${x - 12} L${x - 4},${y - 18} L${x + 6},${y + 16} L${x + 14},${y} H${x + 28}" stroke="${c}" stroke-width="3" fill="none" stroke-linejoin="round"/>`),
  git: (x, y, c) => shapes.push(`<g stroke="${c}" stroke-width="2.6" fill="#fff"><circle cx="${x - 14}" cy="${y - 12}" r="6"/><circle cx="${x - 14}" cy="${y + 14}" r="6"/><circle cx="${x + 16}" cy="${y - 2}" r="6"/><path d="M${x - 14},${y - 6} V${y + 8} M${x - 14},${y - 2} Q${x - 14},${y - 2} ${x + 10},${y - 2}" fill="none"/></g>`),
  mail: (x, y, c) => shapes.push(`<g stroke="${c}" stroke-width="2.6" fill="#fff"><rect x="${x - 26}" y="${y - 16}" width="52" height="34" rx="5"/><path d="M${x - 26},${y - 14} L${x},${y + 6} L${x + 26},${y - 14}" fill="none"/></g>`),
  login: (x, y, c) => shapes.push(`<g stroke="${c}" stroke-width="2.6" fill="none"><circle cx="${x}" cy="${y - 8}" r="9"/><path d="M${x - 20},${y + 22} Q${x - 20},${y + 6} ${x},${y + 6} Q${x + 20},${y + 6} ${x + 20},${y + 22}"/></g>`),
};

// =============== layout ========================================================================
// title
text(W - 40, 78, "MAC Studio System", { size: 46, weight: 700, anchor: "end" });
shapes.push(`<path d="M1380,96 Q1580,88 1760,98" stroke="${C.blue}" stroke-width="4" fill="none" stroke-linecap="round"/>`);
text(W - 40, 124, "AWS 배포 · REST API 구조", { size: 16, fill: C.sub, anchor: "end" });

// user
icons.person(95, 330);
text(95, 405, "사용자", { size: 17, weight: 700 });
text(95, 428, "(PC · 모바일 브라우저)", { size: 12, fill: C.sub });

// FE hosting on AWS
group(210, 30, 760, 170, "프론트엔드 배포 (AWS)", C.purple);
card(235, 82, 210, 96, C.purple, "Route 53", ["도메인 · DNS"]);
card(480, 82, 210, 96, C.teal, "CloudFront", ["CDN · HTTPS(ACM)"]);
card(725, 82, 220, 96, C.orange, "Amplify Hosting", ["Next.js 16 (SSR)"]);
arrow(445, 130, 462, 130, 480, 130);
arrow(690, 130, 708, 130, 725, 130);
icons.cloud(0, 0, C.purple); // (kept off-canvas intentionally; keeps the icon set in one place)
shapes.pop();

// browser web app
group(210, 270, 430, 530, "브라우저 (MAC Studio 웹앱)", "#4b5675");
const cardsA = [
  [C.green, "업로드", ["CSV · XLSX", "끌어다 놓기"]],
  [C.blue, "데이터 확인", ["문제 자동 점검", "한 번에 고치기"]],
  [C.orange, "차트 선택", ["21종 · 분류별", "예시 미리보기"]],
  [C.red, "편집기", ["옵션 패널", "데이터 표 편집"]],
  [C.purple, "내보내기", ["JPG · PNG · TIFF", "300 / 600 DPI"]],
  [C.teal, "마이페이지", ["폴더별 차트 저장", "(회원 전용)"]],
];
cardsA.forEach(([c, t, l], i) => card(232 + (i % 2) * 193, 318 + Math.floor(i / 2) * 132, 176, 112, c, t, l));
text(425, 742, "파일 읽기 · 차트 그리기 · 이미지 만들기는", { size: 13, fill: C.sub });
text(425, 762, "모두 브라우저 안에서 처리 (파일이 서버로 가지 않아요)", { size: 13, fill: C.sub });

// BE
group(760, 270, 580, 530, "백엔드 서버 (MAC-BE · Spring Boot)", C.blue, "0");
shapes.pop();
shapes.push(`<rect x="760" y="270" width="580" height="530" rx="18" fill="none" stroke="#4b5675" stroke-width="2" stroke-dasharray="10 7"/>`);
card(790, 322, 520, 74, C.blue, "REST API  ·  /api/v1", [], CJ ? "#e6f1fb" : "#e9f0ff");
text(1050, 413, "ALB → ECS Fargate (컨테이너) · Access JWT + Refresh 쿠키", { size: 13, fill: C.sub });
card(790, 440, 160, 128, C.green, "인증", ["이메일 · 소셜 로그인", "JWT 발급 · 갱신"]);
card(965, 440, 160, 128, C.orange, "회원 · 약관", ["가입 · 탈퇴", "약관 동의 기록"]);
card(1140, 440, 170, 128, C.red, "저장", ["데이터셋 · 차트", "30MB 한도 관리"]);
card(790, 592, 520, 78, C.purple, "공통 보안", ["CORS 허용 Origin · 요청 횟수 제한 · 오류 코드 표준"]);
text(1050, 722, "클라이언트는 오류의 code 값으로 화면을 분기해요", { size: 13, fill: C.sub });
text(1050, 744, "(인증 POST는 X-Requested-With 헤더 필수)", { size: 13, fill: C.sub });

// external services
group(1430, 270, 330, 530, "외부 서비스", C.purple);
card(1460, 322, 270, 150, C.blue, "소셜 로그인", ["Google · Kakao · Naver", "OAuth 인증 코드 교환"]);
icons.login(1700, 352, C.blue);
card(1460, 504, 270, 150, C.teal, "이메일 발송", ["Amazon SES", "인증 코드 6자리"]);
icons.mail(1700, 534, C.teal);
text(1595, 710, "소셜 client secret은", { size: 13, fill: C.sub });
text(1595, 730, "프론트에 두지 않고 BE만 보관", { size: 13, fill: C.sub });

// data + infra
group(760, 860, 580, 230, "데이터 · 인프라 (AWS)", "#4b5675");
card(785, 910, 160, 150, C.blue, "RDS MySQL", ["회원 · 차트 정보"]);
icons.db(865, 1022, C.blue);
card(965, 910, 160, 150, C.orange, "S3", ["데이터셋 · 차트 파일"]);
icons.bucket(1045, 1022, C.orange);
card(1145, 910, 170, 150, C.red, "Secrets Manager", ["DB · OAuth 비밀값"]);
icons.key(1230, 1022, C.red);

// browser storage
group(210, 860, 430, 230, "브라우저 저장소", "#4b5675");
card(222, 910, 118, 150, C.green, "메모리", ["Access 토큰", "새로고침 시 갱신"]);
card(348, 910, 150, 150, C.blue, "sessionStorage", ["작업 중 차트", "탭 닫으면 삭제"]);
card(506, 910, 118, 150, C.orange, "localStorage", ["테마 · 저장본", "기간 지나면 정리"]);

// ops
group(1430, 860, 330, 230, "운영 · 배포", C.sub, "3 8");
card(1452, 910, 140, 150, C.teal, "CloudWatch", ["로그 · 알람"]);
icons.pulse(1522, 1024, C.teal);
card(1604, 910, 140, 150, C.purple, "GitHub Actions", ["빌드 · 배포"]);
icons.git(1674, 1024, C.purple);

// arrows between groups
arrow(95, 280, 100, 160, 210, 120, null);
arrow(95, 450, 95, 540, 210, 540, "접속", 130, 520);
arrow(590, 200, 560, 235, 530, 270, "페이지 · 정적 파일 전달", 540, 240);
arrow(640, 500, 700, 500, 760, 500, "REST API (JSON)", 700, 478);
arrow(1340, 420, 1385, 420, 1430, 420, "OAuth", 1385, 395);
arrow(1340, 580, 1385, 580, 1430, 580, "메일 요청", 1385, 555);
arrow(1050, 800, 1050, 830, 1050, 860, "SQL · 파일", 1130, 838);
arrow(425, 800, 425, 830, 425, 860, null);

// dotted link between infra and ops
shapes.push(`<path d="M1345,990 H1425" stroke="${C.sub}" stroke-width="2" stroke-dasharray="2 7" stroke-linecap="round"/>`);

const font = (f, w) => `@font-face{font-family:SC;font-weight:${w};src:url("file:///${root.replace(/\\/g, "/")}/app/fonts/${f}")}`;
const html = `<!doctype html><meta charset="utf-8"><style>
${font("SCDream4.otf", 400)}${font("SCDream6.otf", 700)}
html,body{margin:0;background:#fff}svg{display:block;font-family:SC,sans-serif}
</style>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs>
<filter id="rough" x="-2%" y="-2%" width="104%" height="104%"><feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3.2"/></filter>
<marker id="head" viewBox="0 0 12 12" refX="10" refY="6" markerWidth="11" markerHeight="11" orient="auto"><path d="M1,1 L11,6 L1,11" fill="none" stroke="${C.ink}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></marker>
</defs>
<rect width="${W}" height="${H}" fill="#fff"/>
<g filter="url(#rough)">${shapes.join("\n")}</g>
${texts.join("\n")}
</svg>`;

const htmlPath = path.join(here, CJ ? "architecture-cj.html" : "architecture.html");
const pngPath = path.join(here, CJ ? "mac-studio-architecture-cj.png" : "mac-studio-architecture.png");
fs.writeFileSync(htmlPath, html);
execFileSync("C:/Program Files/Google/Chrome/Application/chrome.exe", [
  "--headless=new",
  `--screenshot=${pngPath}`,
  `--window-size=${W},${H}`,
  "--force-device-scale-factor=2",
  "--hide-scrollbars",
  "--virtual-time-budget=4000",
  "file:///" + htmlPath.replace(/\\/g, "/"),
]);
console.log(pngPath, (fs.statSync(pngPath).size / 1024).toFixed(0) + " KB");
