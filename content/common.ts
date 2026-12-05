/**
 * 공통 라이팅 — 소개 사이트 · 실제 화면(시작하기 · 편집 툴 · 마이페이지) · 목업이 함께 써요.
 * 정책(용량 · 해상도 · 저장 위치)이나 용어가 바뀌면 이 파일만 고치면 돼요.
 * 용어 기준(DESIGN.md 27절): 화면 모드 > 라이트 모드 · 다크 모드 / 텍스트 / 항목 열 · 값 열 / 원본 데이터 순서 /
 * 최댓값 · 최솟값 · 평균값 / 차트 유형 / 제목 · 부제목 / 데이터셋 / 불러오기 · 올리기 · 삭제 · 수정 · 선택 / 셀 · 행
 */

/** 브랜드 계층: MAC(상위) > MAC Studio(무료 차트 제작). 짧은 자리는 Studio, 헤더 · 푸터 메뉴는 '스튜디오'(메모 325)
 *  12/03 사용자: 출시 일정이 없는 Expert 안내(카드 · FAQ · 차트 100종 · 1200 DPI)는 사이트에서 모두 뺐어요 */
export const brand = {
  mac: "MAC",
  studio: "MAC Studio",
  studioShort: "Studio",
  /** 헤더 · 푸터 메뉴 이름(메모 325) */
  studioMenu: "스튜디오",
};

/** 이용 조건 — 이용 안내 · FAQ · 시작하기 · 편집 툴이 같은 숫자를 써요 */
export const limits = {
  guestMb: 5,
  memberMb: 10,
  storageMb: 30,
  guestDpi: 300,
  memberDpi: 600,
  liveCharts: 28,
  totalCharts: 28,
};

export const fileTypes = {
  upload: "CSV·XLSX",
  image: "JPG·PNG·TIFF",
  data: "CSV",
};

/** 화면 모드(상위) · 라이트 모드 · 다크 모드(옵션) */
export const themeWords = {
  group: "화면 모드",
  change: "화면 모드 변경",
  light: "라이트 모드",
  dark: "다크 모드",
  toLight: "라이트 모드로 바꾸기",
  toDark: "다크 모드로 바꾸기",
};

/** 자주 쓰는 버튼 — 주요 버튼은 '무료로 시작하기', 차트 목록으로 가는 버튼은 '전체 차트 보기' */
export const actions = {
  start: "무료로 차트 만들기",
  startShort: "시작하기",
  charts: "전체 차트 보기",
  studio: "Studio 둘러보기",
  guide: "데이터 형식 보기",
  guideMore: "데이터 형식 안내",
  mypage: "마이페이지 보기",
  usage: "이용 안내 보기",
  home: "홈으로 돌아가기",
};

/** 사이트 한 줄 소개(메모 313: 첫 화면 두 번째 문장 · 푸터 · 검색 설명이 같은 문장) */
export const tagline = ["가지고 있는 데이터로 차트를 만들고,", "원하는 부분을 직접 편집해 보세요."];

/**
 * 파일 처리 · 저장 위치 — 홈 FAQ · 이용 안내 FAQ · 개인정보 안내 · 개인정보처리방침이 같은 문장을 써요.
 * 지금 버전은 저장한 데이터셋과 차트를 브라우저에 보관해요. 회원 저장을 서버로 바꾸면 storage만 고치면 돼요.
 */
export const policy = {
  processing: "업로드한 파일은 서버로 전송하지 않고 브라우저에서 처리해요.",
  storage: "저장한 데이터셋과 차트는 지금 사용 중인 브라우저에 보관돼요.",
};

/** 다운로드 형식(이미지 · 데이터를 나눠 안내) */
export const downloadWords = {
  image: `완성한 차트는 ${fileTypes.image} 이미지로 다운로드할 수 있어요.`,
  data: `차트에 사용한 데이터는 ${fileTypes.data} 파일로 다운로드할 수 있어요.`,
};

/** 홈 FAQ와 이용 안내 FAQ가 같이 쓰는 답 */
export const sharedFaq = {
  storage: {
    q: "업로드한 데이터는 서버에 저장되나요?",
    a: `아니요. ${policy.processing}\n${policy.storage}`,
  },
  free: `네, ${brand.studio}는 무료예요.\n회원가입 없이도 차트를 만들고 다운로드할 수 있어요.`,
};

/** 저장 공간 표시: 데이터 크기에 따라 KB · MB를 골라요(0.00MB처럼 보이지 않게) */
export function formatBytes(bytes: number) {
  if (bytes <= 0) return "0MB";
  const mb = bytes / 1024 / 1024;
  if (mb < 1) return `${Math.max(1, Math.round(bytes / 1024))}KB`;
  return `${Number(mb.toFixed(1))}MB`;
}
export const storageText = (bytes: number) => `${formatBytes(bytes)} / ${limits.storageMb}MB`;

/** 한국어 조사(과/와 · 을/를 · 이/가): 마지막 글자의 받침으로 골라요. 숫자 · 영문 · 기호는 읽는 소리 기준 */
const DIGIT_BATCHIM = [true, true, false, true, false, false, true, true, true, false]; // 영 일 이 삼 사 오 육 칠 팔 구
export function hasBatchim(word: string) {
  const ch = word.trim().replace(/[’'"”)\]\s]+$/, "").slice(-1);
  if (!ch) return false;
  const code = ch.charCodeAt(0);
  if (code >= 0xac00 && code <= 0xd7a3) return (code - 0xac00) % 28 !== 0;
  if (/[0-9]/.test(ch)) return DIGIT_BATCHIM[Number(ch)];
  if (/[lmnLMN]/.test(ch)) return true;
  return false;
}
export const josa = (word: string, withB: string, withoutB: string) => `${word}${hasBatchim(word) ? withB : withoutB}`;
