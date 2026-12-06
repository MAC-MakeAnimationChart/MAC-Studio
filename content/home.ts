/**
 * 홈 화면 문구 — 문구만 고칠 때는 이 파일만 바꾸면 돼요.
 * 정책 · 용어 · 버튼처럼 다른 페이지와 같이 쓰는 말은 content/common.ts에서 가져와요(같은 말이 갈라지지 않게).
 * 12/02 랜딩 라이팅 수정안 반영: 기능 나열보다 공감 → 서비스 이용으로 이어지게, 두 문장 이상은 의미 단위로 줄 바꿈(\n).
 */
import { CATALOG, type ChartType } from "@/lib/chartCatalog";
import { actions, brand, downloadWords, fileTypes, limits, sharedFaq, tagline } from "./common";

export const nav = [
  { label: brand.studioMenu, href: "/studio" },
  { label: "차트 목록", href: "/charts" },
  { label: "데이터 형식", href: "/guide/data" },
  { label: "이용 안내", href: "/usage" }, // 12/03 사용자: '요금제' → '이용 안내'(비회원 · Studio 회원 비교)
];

export const header = {
  login: { label: "로그인", href: "/login" },
  mypage: { label: "마이페이지", href: "/mypage" },
  logout: "로그아웃",
  cta: { label: actions.startShort, href: "/start" }, // 헤더는 짧게 — 본문 주요 버튼은 '무료로 시작하기'
};

export const hero = {
  rotating: ["과제", "보고서", "팀플", "공모전"],
  titleAfter: "에 필요한 그래프,",
  titleLine2: "MAC으로 완성해 보세요",
  primary: { label: actions.start, href: "/start" },
  secondary: { label: actions.charts, href: "/charts" },
  // 카드가 화면 가득 펴진 뒤 나오는 두 번째 문장 = 사이트 한 줄 소개(메모 313)
  second: tagline,
};

export const formats = {
  items: ["CSV", "XLSX", "막대 차트", "선 차트", "원형 차트", "JPG", "PNG", "TIFF"],
};

export const story = {
  first: { muted: "자료 조사는", strong: "끝났는데," },
  second: { line1: "그래프 하나 수정하는 데", line2: "너무 많은 시간을 쓰고 있나요?" },
  files: [
    { name: "survey_2026.csv", meta: "1,204행" },
    { name: "실험3_결과.xlsx", meta: "6개 시트" },
    { name: "월별_방문자.csv", meta: "12행" },
    { name: "센서_로그.csv", meta: "8,640행" },
    { name: "응답_정리.xlsx", meta: "312행" },
    { name: "분기_매출.xlsx", meta: "4개 시트" },
    { name: "온도_측정.csv", meta: "2,880행" },
    { name: "패널_조사.csv", meta: "5,016행" },
  ],
  problems: [
    // 12/05 대학생 타깃 라이팅(GPT 검수본): 모바일은 앞 3장만 보여서 대학생 상황 3장을 앞에
    { app: "엑셀 차트", badge: "3번째 수정", title: "PPT랑 그래프 색이 안 맞아요.", meta: "색상부터 글자 크기까지 다시 맞춰야 해요." },
    { app: "AI 채팅", badge: "4번째 요청", title: "막대 색상만 바꾸고 싶은데,", meta: "수정할 내용을 또 설명해야 해요." },
    { app: "팀플 피드백", badge: "수정 요청", title: "그래프마다 색상이 달라요.", meta: "글자 크기도 통일해 주세요." },
    { app: "PPT 캡처", badge: "72 DPI", title: "확대하니 글자가 흐려져요.", meta: "이대로는 인쇄하기 어려울 것 같아요." },
    { app: "Python", badge: "실행 오류", title: "ModuleNotFoundError", meta: "matplotlib을 다시 설치해야겠어요." },
  ],
  // 마지막 장면은 가운데 로고를 사이에 두고 양옆으로 갈라지는 한 줄이라, 핵심 메시지를 그대로 둘로 나눴어요
  introLeft: "그래프는 MAC으로,",
  introRight: "직접 바꾸고 바로\u00a0확인하세요", // 모바일 두 줄일 때 '바로 확인하세요'가 한 줄에 오게(붙임 공백)
};

export const dashboard = {
  title: "내 데이터셋",
  tabs: [
    { label: "전체", count: 6 },
    { label: "편집 완료", count: 3 },
    { label: "확인 필요", count: 2 },
    { label: "보관", count: 1 },
  ],
  columns: ["데이터셋", "크기", "차트", "상태", "최근 수정"],
  status: { done: "편집 완료", check: "확인 필요", reading: "불러오는 중" },
  loading: "파일을 불러오는 중이에요",
  rows: [
    { file: "survey_2026.csv", size: "1,204 × 8", charts: "파일을 불러오는 중이에요", status: "reading", when: "방금" },
    { file: "실험3_결과.xlsx", size: "96 × 5", charts: "막대 2", status: "done", when: "10분 전" },
    { file: "월별_방문자.csv", size: "12 × 3", charts: "선 1 · 막대 1", status: "done", when: "1시간 전" },
    { file: "응답_정리.xlsx", size: "312 × 14", charts: "원형 1", status: "check", when: "어제" },
    { file: "센서_로그.csv", size: "8,640 × 4", charts: "—", status: "check", when: "어제" },
    { file: "분기_매출.xlsx", size: "16 × 6", charts: "막대 3", status: "done", when: "3일 전" },
  ],
};

/** 차트 소개 카드 — 이름 · 설명은 차트 목록(lib/chartCatalog)과 같은 문장을 써요. 6종 모두 지금 만들 수 있어요 */
const card = (kind: string, type: ChartType) => {
  const it = CATALOG.find((c) => c.type === type)!;
  return { kind, type, name: it.name, when: it.desc, status: "live" as const };
};
export const gallery = {
  title: ["데이터에 어울리는", "차트를 찾아보세요"],
  // 차트 소개 구간(FeatureScroll)과 차트 갤러리가 같이 써요
  cards: [card("bar", "bar"), card("line", "line"), card("pie", "pie"), card("group", "groupBar"), card("area", "stackArea"), card("donut", "donut")],
};

export const allFeatures = {
  eyebrow: "Features",
  // 12/03 사용자(메모 329): Features 섹션만 줄 바꿈 없이 띄어쓰기로 이어 붙임 — 제목 · 카드 설명 모두(다른 섹션은 문장마다 줄 바꿈 유지)
  title: ["차트를 만드는 일이 조금 더 편해지도록"],
  items: [
    {
      key: "folders",
      title: "만들었던 차트, 언제든 다시 편집하세요",
      desc: "같은 데이터로 만든 차트를 한곳에 모아 관리할 수 있어요. 저장한 차트는 언제든 다시 열어 편집할 수 있어요.",
      link: { label: actions.mypage, href: "/mypage" },
    },
    {
      key: "theme",
      title: "나에게 편한 화면에서 작업하세요",
      desc: "넓은 화면에서는 라이트 모드와 다크 모드를 바꿀 수 있어요. 선택한 화면 모드는 같은 브라우저에서 유지돼요.",
      link: { label: actions.studio, href: "/studio" },
    },
    {
      key: "guest",
      title: "회원가입 없이 바로 시작하세요",
      desc: "로그인하지 않아도 차트를 만들고 다운로드할 수 있어요. 만든 차트를 저장하고 싶을 때 가입해 주세요.",
      link: { label: actions.start, href: "/start" },
    },
  ],
};

export const onboarding = {
  eyebrow: "How it works",
  title: ["파일 하나로 시작하는", "차트 만들기"],
  steps: [
    { n: "01", title: "파일 올리기", desc: "CSV·엑셀 파일을 올려 주세요.\n첫 번째 행에 열 이름을 입력하면 데이터를 불러올 수 있어요.", link: { label: actions.guide, href: "/guide/data" } },
    { n: "02", title: "데이터 확인하기", desc: "불러온 데이터의 열 이름과 유형을 확인해 주세요.\n숫자에 섞인 단위는 버튼을 눌러 정리할 수 있어요.", link: { label: actions.guideMore, href: "/guide/data" } },
    { n: "03", title: "차트 선택하기", desc: "예시를 보고 만들고 싶은 차트를 선택해 주세요.\n차트에 사용할 열은 자동으로 지정돼요.", link: { label: actions.charts, href: "/charts" } },
    { n: "04", title: "편집하고 다운로드하기", desc: `제목, 색상, 축, 범례를 직접 바꿔 보세요.\n완성한 차트는 ${fileTypes.image} 이미지로,\n데이터는 ${fileTypes.data} 파일로 다운로드할 수 있어요.`, link: { label: actions.studio, href: "/studio" } },
  ],
};

export const privacy = {
  eyebrow: "Privacy",
  title: ["데이터는 안전하게,", "파일은 브라우저에서 처리해요"],
  items: [
    { icon: "shield", title: "파일은 브라우저에서 처리해요", desc: "차트를 만드는 동안 업로드한 파일은\n서버로 보내지 않고 브라우저에서 직접 처리해요." },
    { icon: "folder", title: "원하는 데이터만 저장하세요", desc: `회원이 저장을 누른 데이터셋과 차트만 서버에 보관해요.\n최대 ${limits.storageMb}MB의 저장 공간을 제공해요.` },
    { icon: "trash", title: "필요 없는 데이터는 언제든 삭제하세요", desc: "저장한 데이터셋과 차트는 마이페이지에서 직접 삭제할 수 있어요." },
  ],
  // 패널 두 개에 놓일 3D 차트(막대 · 원형)
  coins: ["bar", "pie"],
};

export const faq = {
  eyebrow: "FAQ",
  title: ["자주 묻는 질문"],
  items: [
    { q: `${brand.studio}는 무료인가요?`, a: sharedFaq.free },
    { q: "어떤 파일을 올릴 수 있나요?", a: `${fileTypes.upload} 파일을 올릴 수 있어요.\n비회원은 최대 ${limits.guestMb}MB, 회원은 최대 ${limits.memberMb}MB까지 올릴 수 있어요.\n첫 번째 행에는 열 이름을 입력해 주세요.` },
    sharedFaq.storage,
    { q: "회원가입 없이도 이용할 수 있나요?", a: "네. 회원가입 없이 차트를 만들고 다운로드할 수 있어요.\n만든 차트를 저장하고 다시 편집하고 싶다면 회원가입을 해 주세요." },
    { q: "어떤 차트를 만들 수 있나요?", a: `막대, 선, 원형 차트부터 히트맵, 생키 다이어그램, 세계 지도까지 총 ${limits.liveCharts}종의 차트를 만들 수 있어요.` }, // 12/05 사용자 확정 문구
    { q: "어떤 파일 형식으로 다운로드할 수 있나요?", a: `${downloadWords.image}\n${downloadWords.data}` },
    { q: "발표 자료에 차트를 넣을 수 있나요?", a: "네. PNG로 다운로드하면 PPT나 구글 슬라이드에 넣을 수 있어요.\n인쇄할 때는 TIFF 형식을 참고해 주세요." }, // 12/05 대학생 타깃 라이팅(GPT 검수본 H-19)
    { q: "다크 모드를 사용할 수 있나요?", a: "네. 편집 화면이 1024px 이상일 때 왼쪽 아래에서 화면 모드를 바꿀 수 있어요.\n선택한 화면 모드는 같은 브라우저에서 유지돼요." },
  ],
};

/** 홈 마지막 장면은 글자 없는 그림이라 지금은 쓰지 않아요(되살릴 때를 위해 남겨 둠) */
export const cta = {
  eyebrow: "For students & researchers",
  title: ["누구에게나 쉬운", "데이터 시각화"],
  lead: ["복잡한 도구나 전문 지식 없이도", "누구나 정확하고 명확한 그래프를 만들 수 있어요."],
};

export const footer = {
  tagline: { muted: tagline[0], strong: tagline[1] }, // 메모 313
  columns: [
    {
      title: brand.mac,
      links: [
        { label: "홈", href: "/" },
        { label: brand.studioMenu, href: "/studio" },
        { label: "차트 목록", href: "/charts" },
        { label: "데이터 형식", href: "/guide/data" },
        { label: "이용 안내", href: "/usage" },
      ],
    },
    {
      title: "계정",
      links: [
        { label: "로그인", href: "/login" },
        { label: "회원가입", href: "/signup" },
        { label: "마이페이지", href: "/mypage" },
      ],
    },
    {
      title: "정책",
      links: [
        { label: "이용약관", href: "/terms" },
        { label: "개인정보처리방침", href: "/privacy" },
        { label: "문의하기", href: "mailto:macstudio0107@gmail.com" },
      ],
    },
  ],
  formatsTitle: "지원 형식",
  formats: ["CSV", "XLSX", "JPG", "PNG", "TIFF"],
  copyright: "© 2026 MAC (Make a Chart). All rights reserved.",
};
