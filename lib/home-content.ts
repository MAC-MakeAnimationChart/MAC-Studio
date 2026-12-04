// Home page copy (design handoff content/home.ts, adapted to what Studio really offers).
import {
  FREE_UPLOAD_MB,
  MEMBER_STORAGE_MB,
  MEMBER_UPLOAD_MB,
} from "@/lib/limits";

export const HERO = {
  rotating: ["논문", "보고서", "발표 자료", "과제"],
  titleAfter: "에 필요한 차트,",
  titleLine2: "MAC으로 만들어 보세요",
  second: ["CSV·엑셀 파일을 차트로 만들고,", "원하는 곳에 활용해 보세요."],
};

export const STORY = {
  first: { muted: "데이터 정리는", strong: "끝났는데," },
  second: {
    line1: "차트 하나 만드는 데",
    line2: "너무 많은 시간을 쓰고 있나요?",
  },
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
    {
      app: "엑셀 차트",
      badge: "3번째 수정",
      title: "축 글자가 겹쳐요.",
      meta: "글꼴 크기를 바꿨더니 범례 위치도 달라졌어요.",
    },
    {
      app: "Python",
      badge: "실행 오류",
      title: "ModuleNotFoundError",
      meta: "matplotlib을 다시 설치해야겠어요.",
    },
    {
      app: "피드백",
      badge: "수정 요청",
      title: "이미지 해상도가 너무 낮아요.",
      meta: "인쇄할 수 있도록 다시 보내 주세요.",
    },
    {
      app: "PPT 캡처",
      badge: "72 DPI",
      title: "확대하니 글자가 흐려져요.",
      meta: "이대로는 인쇄하기 어려울 것 같아요.",
    },
    {
      app: "통계 코드",
      badge: "편집 중",
      title: "막대 색상만 바꾸고 싶은데,",
      meta: "코드부터 다시 찾아봐야 해요.",
    },
  ],
  introLeft: "차트는 MAC으로,",
  introRight: "데이터에 더 집중하세요",
  datasets: [
    {
      file: "survey_2026.csv",
      size: "1,204 × 8",
      charts: "막대 2",
      when: "방금",
    },
    {
      file: "월별_방문자.csv",
      size: "12 × 3",
      charts: "선 1 · 막대 1",
      when: "1시간 전",
    },
    {
      file: "응답_정리.xlsx",
      size: "312 × 14",
      charts: "원형 1",
      when: "어제",
    },
    {
      file: "분기_매출.xlsx",
      size: "16 × 6",
      charts: "막대 3",
      when: "3일 전",
    },
  ],
};

export const FEATURES = {
  eyebrow: "Features",
  title: "차트를 만드는 일이 조금 더 편해지도록",
  items: [
    {
      title: "만들었던 차트, 언제든 다시 편집하세요",
      desc: "같은 데이터로 만든 차트를 한곳에 모아 관리할 수 있어요. 저장한 차트는 언제든 다시 열어 편집할 수 있어요.",
      link: { label: "마이페이지 보기", href: "/mypage" },
    },
    {
      title: "나에게 편한 화면에서 작업하세요",
      desc: "브라우저 설정에 따라 화면 모드가 자동으로 적용돼요. 라이트 모드와 다크 모드는 언제든 바꿀 수 있어요.",
      link: { label: "Studio 둘러보기", href: "/studio" },
    },
    {
      title: "회원가입 없이 바로 시작하세요",
      desc: "로그인하지 않아도 차트를 만들고 다운로드할 수 있어요. 만든 차트를 저장하고 싶을 때 가입해 주세요.",
      link: { label: "무료로 시작하기", href: "/studio" },
    },
  ],
};

export const STEPS = {
  eyebrow: "How it works",
  title: ["파일 하나로 시작하는", "간편한 차트 제작"],
  items: [
    {
      title: "파일 올리기",
      desc: "CSV·엑셀 파일을 올려 주세요.\n첫 번째 행에 열 이름을 입력하면 데이터를 불러올 수 있어요.",
      link: { label: "데이터 형식 보기", href: "/guide" },
    },
    {
      title: "데이터 확인",
      desc: "불러온 데이터의 열 이름과 데이터 유형을 확인해 주세요.\n잘못 인식된 데이터가 있는지 미리 확인할 수 있어요.",
      link: { label: "데이터 형식 안내", href: "/guide" },
    },
    {
      title: "차트 선택",
      desc: "데이터에 맞는 차트를 선택해 주세요.\n차트에 마우스를 올리면 어떤 형태로 만들어지는지 미리 볼 수 있어요.",
      link: { label: "전체 차트 보기", href: "/#charts" },
    },
    {
      title: "편집 및 다운로드",
      desc: "제목부터 축, 범례, 색상까지 원하는 모습으로 편집해 보세요.\n완성한 차트는 JPG·PNG·TIFF 이미지로,\n데이터는 CSV 파일로 다운로드할 수 있어요.",
      link: { label: "Studio 둘러보기", href: "/studio" },
    },
  ],
};

export const PRIVACY = {
  eyebrow: "Privacy",
  title: ["데이터는 안전하게,", "파일은 브라우저에서 처리해요"],
  items: [
    {
      title: "서버로 전송하지 않아요",
      desc: "차트를 만드는 동안 업로드한 파일은 서버로 전송되지 않아요.\n브라우저에서 직접 처리해요.",
    },
    {
      title: "원하는 데이터만 저장하세요",
      desc: `회원이 직접 저장한 데이터셋과 차트만 보관돼요.\n최대 ${MEMBER_STORAGE_MB}MB의 저장 공간을 제공해요.`,
    },
    {
      title: "필요 없는 데이터는 언제든 삭제하세요",
      desc: "저장한 데이터셋과 차트는 마이페이지에서 직접 삭제할 수 있어요.",
    },
  ],
};

export const faqItems = (chartCount: number) => [
  {
    q: "MAC Studio는 무료인가요?",
    a: "네. 차트를 만들고 내려받는 기능은 모두 무료예요.\n만든 차트를 저장하고 싶을 때만 회원가입을 해 주세요.",
  },
  {
    q: "어떤 파일을 올릴 수 있나요?",
    a: `CSV·XLSX 파일을 올릴 수 있어요.\n비회원은 최대 ${FREE_UPLOAD_MB}MB, 회원은 최대 ${MEMBER_UPLOAD_MB}MB까지 올릴 수 있어요.\n첫 번째 행에는 열 이름을 입력해 주세요.`,
  },
  {
    q: "업로드한 데이터는 서버에 저장되나요?",
    a: "아니요. 업로드한 파일은 서버로 전송하지 않고 브라우저에서 처리해요.\n저장한 데이터셋과 차트는 지금 사용 중인 브라우저에 보관돼요.",
  },
  {
    q: "회원가입 없이도 이용할 수 있나요?",
    a: "네. 회원가입 없이 차트를 만들고 다운로드할 수 있어요.\n만든 차트를 저장하고 다시 편집하고 싶다면 회원가입을 해 주세요.",
  },
  {
    q: "어떤 차트를 만들 수 있나요?",
    a: `막대, 선, 원형, 폭포, 파레토 차트 등 ${chartCount}종의 차트를 만들 수 있어요.`,
  },
  {
    q: "어떤 파일 형식으로 다운로드할 수 있나요?",
    a: "완성한 차트는 JPG·PNG·TIFF 이미지로 다운로드할 수 있어요.\n차트에 사용한 데이터는 CSV 파일로 다운로드할 수 있어요.",
  },
  {
    q: "다크 모드를 사용할 수 있나요?",
    a: "네. 브라우저 설정에 따라 화면 모드가 자동으로 적용돼요.\n헤더의 화면 모드 버튼에서 라이트 모드와 다크 모드를 바꿀 수 있어요.",
  },
];
