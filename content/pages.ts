/**
 * 하위 페이지 문구 — Studio · 차트 목록 · 데이터 형식 · 이용 안내 · 로그인/회원가입 · 시작하기 · 편집 툴 · 마이페이지 · 약관.
 * 숫자(용량 · 해상도 · 차트 수) · 브랜드 이름 · 자주 쓰는 버튼 · 저장 위치 안내는 content/common.ts 한곳에서 가져와요.
 * 12/02 라이팅 기준(DESIGN.md 27절): 버튼은 짧은 행동 · 설명과 상태는 해요체 · 오류는 '문제 안내 + 해결 방법' ·
 * 두 문장 이상은 의미 단위로 줄 바꿈(\n, 화면에서는 whitespace-pre-line).
 */
import type { SavedEditorState } from "@/components/page/EditorTool";
import type { ChartType } from "@/lib/chartCatalog";
import { CHART_FONTS } from "@/lib/chart-fonts";
import { actions, brand, fileTypes, hasBatchim, limits, policy, sharedFaq } from "./common";

/** 첫 번째 · 두 번째 … (행 순서를 말로) */
const ORD = ["첫", "두", "세", "네", "다섯", "여섯", "일곱", "여덟", "아홉", "열"];
const ord = (n: number) => (ORD[n - 1] ? `${ORD[n - 1]} 번째` : `${n}번째`);

export const studioPage = {
  eyebrow: brand.studio,
  title: ["색상부터 글자까지,", "필요한 부분만 바꿔 보세요"], // 메모 315 → 12/05 라이팅 최종 수정안
  /** 검색 설명(meta)만 — 화면에서는 뺐어요(메모 204) */
  lead: `${brand.studio}는 무료 차트 편집 도구예요. ${fileTypes.upload} 파일로 차트를 만들고, 바꾸고 싶은 부분은 따로 설명하지 않아도 직접 바꾸고 바로 확인할 수 있어요.`,
  primary: { label: actions.start, href: "/start" },
  secondary: { label: actions.charts, href: "/charts" },
  rows: [
    {
      key: "upload",
      step: "01 · 파일 올리기",
      title: "가지고 있는 데이터로 시작하세요",
      desc: `${fileTypes.upload} 파일을 최대 ${limits.guestMb}MB까지, 회원은 ${limits.memberMb}MB까지 올릴 수 있어요.\n${policy.processing}`, // 메모 302
      link: { label: actions.guideMore, href: "/guide/data" },
    },
    {
      key: "review",
      step: "02 · 데이터 확인하기",
      title: "차트를 만들기 전,\n데이터를 확인하세요",
      desc: "제목 행부터 숫자에 포함된 단위, 비어 있는 셀까지\n차트 제작에 문제가 될 수 있는 부분을 찾아 드려요.\n대부분의 문제는 클릭 한 번으로 수정할 수 있어요.",
    },
    {
      key: "pick",
      step: "03 · 차트 선택하기",
      title: "데이터에 어울리는\n차트를 찾아보세요",
      desc: `막대 차트부터 히트맵, 생키 다이어그램까지 ${limits.liveCharts}종의 차트를 만들 수 있어요.\n차트를 선택하면 데이터에 맞춰 기본 차트가 만들어져요.`, // 메모 303 · 12/05 사용자 확정 문구
      link: { label: actions.charts, href: "/charts" },
    },
    {
      key: "edit",
      step: "04 · 편집하고 다운로드하기",
      title: "결과를 바로 보면서 직접 완성하세요",
      desc: `제목, 색상, 축, 범례부터 여백과 데이터 출처까지 직접 바꿀 수 있어요.\n바꾼 내용은 바로 반영되고, 불러온 데이터도 직접 수정할 수 있어요.\n완성한 차트는 ${fileTypes.image} 이미지로,\n데이터는 ${fileTypes.data} 파일로 다운로드할 수 있어요.`, // 메모 304
    },
    {
      key: "folders",
      step: "데이터셋 관리",
      title: "만들었던 차트,\n언제든 다시 열어 보세요",
      // 메모 305: 저장 공간 이야기는 빼고 '저장한'부터 줄 바꿈
      desc: "차트를 저장하면 데이터셋 폴더에서 볼 수 있어요.\n저장한 데이터셋과 차트는 마이페이지에서 삭제할 수 있어요.",
      link: { label: actions.usage, href: "/usage" },
    },
    {
      key: "theme",
      step: "화면 모드",
      title: "나에게 편한 화면에서 작업하세요",
      // 메모 306: '편집 화면'부터 줄 바꿈, 차트 이야기는 뺐어요
      desc: "넓은 화면에서는 왼쪽 아래에서 라이트 모드와 다크 모드를 바꿀 수 있어요.\n선택한 화면 모드는 같은 브라우저에서 유지돼요.",
    },
  ],
};

/** 차트 목록 — 목록 자체는 lib/chartCatalog(팀 서비스 MAC Studio와 같은 28종 · 이용 가능 12종) */
export const chartsPage = {
  eyebrow: "Charts",
  title: ["비교부터 변화까지,", "데이터에 맞는 차트를 찾아보세요"], // 메모 316 → 12/05 라이팅 최종 수정안
  /** 검색 설명(meta)만 — 화면에서는 뺐어요(메모 125) */
  lead: `막대·선·원형 차트부터 히트맵·생키 다이어그램까지, ${limits.liveCharts}종의 차트를 만들어 보세요.`, // 12/05 사용자 확정 문구
  primary: { label: actions.start, href: "/start" },
  listTitle: "차트 둘러보기", // 메모 316
  all: "전체",
  soonLabel: "준비 중", // 메모 316: 출시 일정이 정해지지 않아 '준비 중' 유지
};

export const guidePage = {
  eyebrow: "Data format",
  title: ["차트를 만들기 전,", "데이터를 준비해 주세요"], // 메모 317(314보다 나중 메모)
  /** 검색 설명(meta)만 — 화면에서는 뺐어요(메모 129) */
  lead: "파일을 올리기 전, 차트에 맞는 데이터 형식을 확인해 주세요.",
  facts: [
    { k: "지원 파일", v: fileTypes.upload },
    { k: "최대 용량", v: `${limits.guestMb}MB(회원 ${limits.memberMb}MB)` },
    { k: "처리 방식", v: "브라우저 내 처리" },
  ],
  rows: [
    {
      key: "header",
      step: "STEP 01",
      title: "첫 번째 행에\n열 이름을 입력해 주세요",
      desc: "첫 번째 행은 데이터의 열 이름으로 인식해요.\n단위가 있다면 ‘방문자(명)’처럼 열 이름에 함께 입력해 주세요.",
    },
    {
      key: "cell",
      step: "STEP 02",
      title: "숫자 값에는 숫자만 입력해 주세요",
      desc: "숫자에 문자나 단위가 포함되면 숫자로 인식되지 않을 수 있어요.\n단위는 열 이름에 표시하고, 셀에는 숫자만 입력해 주세요.",
    },
    {
      key: "merge",
      step: "STEP 03",
      title: "병합된 셀과 빈 행을 정리해 주세요",
      // 메모 307
      desc: "병합된 셀이나 비어 있는 행이 있으면\n데이터를 정확하게 불러오기 어려워요.\n불필요한 제목은 삭제하고, 셀 병합을 해제한 뒤 빈 행을 정리해 주세요.",
    },
    {
      key: "needs",
      step: "차트별 데이터",
      title: "만들고 싶은 차트에 맞게\n데이터를 준비하세요",
      desc: "MAC이 열마다 데이터 유형을 확인해요.\n지금 데이터로 만들 수 없는 차트는 어떤 열이 필요한지 알려 드려요.",
      link: { label: actions.charts, href: "/charts" },
    },
  ],
  samplesTitle: "샘플 데이터로 연습해 보세요",
  samples: [
    { file: "monthly_traffic.csv", name: "월별 방문자·전환수", meta: "6행 · 3열", chart: "막대·그룹 막대·선 차트" },
    { file: "grade_satisfaction.csv", name: "학년별 만족도", meta: "5행 · 4열", chart: "막대·오차 막대 차트" },
    { file: "channel_share.csv", name: "유입 경로 비율", meta: "4행 · 2열", chart: "원형·도넛 차트" },
    { file: "channel_visitors.csv", name: "채널별 월 방문자", meta: "6행 · 4열", chart: "누적 막대·누적 면적 차트" },
    { file: "cash_flow.csv", name: "항목별 현금 증감", meta: "6행 · 2열", chart: "폭포 차트" },
    { file: "template.csv", name: "빈 양식", meta: "열 이름만", chart: "내 데이터를 채워 넣는 양식" },
  ],
  /** 수정이 필요한 데이터(팀 서비스 데이터 형식 안내와 같은 다섯 가지) · 메모 308: 카드 아래 설명 문장은 뺐어요 */
  problemsTitle: "이런 데이터는 수정이 필요해요",
  bad: "수정 전",
  good: "수정 후",
  blankCell: "(빈 셀)",
  problems: [
    {
      key: "title",
      title: "첫 번째 행에 별도 제목이 있어요",
      bad: [["2025년 월별 현황", "", ""], ["월", "방문자", "전환수"], ["1월", "1200", "90"], ["2월", "1850", "140"]],
      good: [["월", "방문자", "전환수"], ["1월", "1200", "90"], ["2월", "1850", "140"]],
    },
    {
      key: "units",
      title: "숫자에 단위가 포함되어 있어요",
      bad: [["월", "방문자", "증가율"], ["1월", "1,200명", "12.5%"], ["2월", "1,850명", "54.1%"]],
      good: [["월", "방문자(명)", "증가율(%)"], ["1월", "1200", "12.5"], ["2월", "1850", "54.1"]],
    },
    {
      key: "wide",
      title: "시간 데이터가 가로로 나열되어 있어요",
      bad: [["지역", "2022", "2023", "2024"], ["서울", "120", "135", "150"], ["부산", "80", "85", "90"]],
      good: [["연도", "서울", "부산"], ["2022", "120", "80"], ["2023", "135", "85"], ["2024", "150", "90"]],
    },
    {
      key: "total",
      title: "데이터에 합계가 포함되어 있어요",
      bad: [["지역", "매출"], ["서울", "300"], ["부산", "200"], ["합계", "500"]],
      good: [["지역", "매출"], ["서울", "300"], ["부산", "200"]],
    },
    {
      key: "blank",
      title: "숫자 값이 비어 있어요",
      bad: [["월", "방문자"], ["1월", "1200"], ["2월", ""], ["3월", "1500"]],
      good: [["월", "방문자"], ["1월", "1200"], ["3월", "1500"]],
    },
  ],
  needsTitle: "차트별로 필요한\n데이터를 확인하세요",
  needsHead: ["차트", "필요한 데이터", "활용 예시"], // 메모 309·311·317
  /** AI로 데이터 정리하기(팀 서비스와 같은 프롬프트) · 메모 312 */
  ai: {
    title: "AI 챗봇으로 데이터 정리하기",
    steps: [
      "만들고 싶은 차트를 선택하고 ‘프롬프트 복사’를 눌러 주세요.",
      "복사한 프롬프트를 AI 챗봇에 붙여 넣고,\n하단에 원본 데이터를 입력해 주세요.",
      "AI가 정리한 데이터를 CSV 파일로 저장하거나\n엑셀에 붙여 넣은 뒤 올려 주세요.",
    ],
    chartLabel: "만들 차트",
    unknown: "아직 모르겠어요",
    copy: "프롬프트 복사",
    copied: "프롬프트를 복사했어요.",
    copyFail: "프롬프트를 복사하지 못했어요.\n아래 프롬프트를 직접 선택해서 복사해 주세요.",
    base: [
      "당신은 데이터 정리 도우미입니다. 아래 [원본 데이터]를 차트 서비스(MAC Studio)에 올릴 수 있는 CSV 표로 바꿔 주세요.",
      "",
      "[표 규칙]",
      "1. 첫 행은 열 이름입니다. 제목, 설명, 출처, 빈 행은 넣지 마세요.",
      "2. 첫 번째 열은 항목 이름입니다. (예: 월, 지역, 제품명)",
      "3. 두 번째 열부터는 숫자만 넣습니다. 단위(%, 원, 명 등)와 천 단위 쉼표는 빼고, 단위는 열 이름에 적어 주세요. (예: 매출(만원))",
      "4. 한 행이 항목 하나입니다. 합계·소계 행, 병합된 셀, 빈 행은 없애 주세요.",
      "5. 시간(연도·월)이 있으면 첫 번째 열에 세로로 놓고, 오래된 것부터 순서대로 정렬해 주세요.",
      "6. 값이 없는 셀은 비워 두지 말고, 그 행을 빼거나 0으로 채우고 어떻게 했는지 알려 주세요.",
    ],
    tail: [
      "",
      "[출력 형식]",
      "- 쉼표(,)로 구분한 CSV만 코드 블록으로 출력해 주세요. 첫 행은 열 이름입니다.",
      "- 표 아래에 바꾼 내용(삭제한 행, 합친 값, 채운 값 등)을 한두 문장으로 요약해 주세요.",
      "",
      "[예시]",
      "월,방문자(명),전환수(건)",
      "1월,1200,90",
      "2월,1850,140",
      "",
      "[원본 데이터]",
      "(여기에 원본 데이터를 붙여 넣거나 파일을 첨부해 주세요)",
    ],
    byChart: {
      bar: "차트 유형: 막대 차트. 비교할 항목을 한 행씩, 크기를 숫자 열로 만들어 주세요.",
      groupBar: "차트 유형: 그룹 막대 차트. 비교할 항목을 한 행씩 두고, 나란히 비교할 값들을 각각 숫자 열로 만들어 주세요(열 이름이 범례가 돼요). 숫자 열은 8개 이내로 해 주세요.",
      stackBar: "차트 유형: 누적 막대 차트. 비교할 항목을 한 행씩 두고, 합쳐서 쌓을 값들을 각각 숫자 열로 만들어 주세요(열 이름이 범례가 돼요). 합계 열은 넣지 마세요. 숫자 열은 8개 이내로 해 주세요.",
      stack100: "차트 유형: 100% 누적 막대 차트. 비교할 항목을 한 행씩 두고, 구성 요소들을 각각 숫자 열로 만들어 주세요(열 이름이 범례가 돼요). 비율로 바꾸지 말고 원래 값 그대로 두세요(차트가 계산해요). 합계 열과 음수는 넣지 마세요.",
      errorBar: "차트 유형: 오차 막대 차트. 항목을 한 행씩 두고, 두 번째 열은 평균값, 세 번째 열은 오차(± 값, 예: 표준편차)를 숫자로 넣어 주세요.",
      waterfall: "차트 유형: 폭포 차트. 시작 값과 증감 항목을 순서대로 한 행씩 두고, 늘어난 값은 양수, 줄어든 값은 음수(-)로 적어 주세요. 합계 행은 넣지 마세요(차트가 자동으로 계산해요).",
      pareto: "차트 유형: 파레토 차트. 원인·유형 같은 항목을 한 행씩, 건수나 금액을 숫자 열 하나로 만들어 주세요. 음수는 쓰지 마세요.",
      line: "차트 유형: 선 차트. 시간(연도·월·일)을 첫 번째 열에 세로로, 오래된 것부터 정렬해 주세요.",
      area: "차트 유형: 면적 차트. 시간(연도·월·일)을 첫 번째 열에 세로로, 오래된 것부터 정렬해 주세요. 값은 숫자 열 하나로 만들어 주세요.",
      stackArea: "차트 유형: 누적 면적 차트. 시간(연도·월·일)을 첫 번째 열에 세로로, 오래된 것부터 정렬하고, 쌓을 값들을 각각 숫자 열로 만들어 주세요(열 이름이 범례가 돼요). 합계 열과 음수는 넣지 마세요.",
      pie: "차트 유형: 원형 차트. 숫자 열은 하나만 두고, 항목은 10개 이내로 해 주세요. 작은 항목은 ‘기타’로 합쳐 주세요. 음수는 쓰지 마세요.",
      donut: "차트 유형: 도넛 차트. 숫자 열은 하나만 두고, 항목은 10개 이내로 해 주세요. 작은 항목은 ‘기타’로 합쳐 주세요. 음수는 쓰지 마세요.",
      // 12/04 새 16종: 팀 서비스 프롬프트 그대로(기존 12종처럼 '차트 종류'→'차트 유형', '줄'→'행')
      treemap: "차트 유형: 트리맵. 항목을 한 행씩 두고 크기를 숫자 열 하나로 만들어 주세요. 묶고 싶은 상위 분류가 있으면 첫 번째 열에 분류, 두 번째 열에 항목, 세 번째 열에 숫자를 두세요. 음수는 쓰지 마세요.",
      sunburst: "차트 유형: 선버스트 차트. 첫 번째 열에 상위 분류, 두 번째 열에 항목, 세 번째 열에 숫자를 두고 한 행에 항목 하나씩 적어 주세요. 분류별 합계 행은 넣지 마세요(차트가 계산해요). 음수는 쓰지 마세요.",
      histogram: "차트 유형: 히스토그램. 평균이나 개수로 요약하지 말고 원본 값을 한 행에 하나씩 두세요. 첫 번째 열에는 이름이나 번호, 두 번째 열에는 숫자를 적어 주세요.",
      density: "차트 유형: 밀도 그래프. 평균이나 개수로 요약하지 말고 원본 값을 한 행에 하나씩 두세요. 첫 번째 열에는 이름이나 번호, 두 번째 열에는 숫자를 적어 주세요.",
      box: "차트 유형: 박스 플롯. 평균 같은 요약 없이 원본 값을 한 행에 하나씩 두고, 첫 번째 열에 그룹 이름(같은 이름이 여러 행), 두 번째 열에 숫자를 적어 주세요.",
      violin: "차트 유형: 바이올린 플롯. 평균 같은 요약 없이 원본 값을 한 행에 하나씩 두고, 첫 번째 열에 그룹 이름(같은 이름이 여러 행), 두 번째 열에 숫자를 적어 주세요.",
      strip: "차트 유형: 스트립 플롯. 평균 같은 요약 없이 원본 값을 한 행에 하나씩 두고, 첫 번째 열에 그룹 이름(같은 이름이 여러 행), 두 번째 열에 숫자를 적어 주세요.",
      scatter: "차트 유형: 산점도. 점 하나를 한 행씩 두고, 첫 번째 열에는 이름, 두 번째 열에는 가로축 숫자, 세 번째 열에는 세로축 숫자를 적어 주세요. 합계나 평균으로 묶지 마세요.",
      bubble: "차트 유형: 버블 차트. 원 하나를 한 행씩 두고, 첫 번째 열에는 이름, 두 번째 열에는 가로축 숫자, 세 번째 열에는 세로축 숫자, 네 번째 열에는 원 크기가 될 숫자(양수)를 적어 주세요.",
      heatmap: "차트 유형: 히트맵. 행 이름을 첫 번째 열에, 비교할 값들을 숫자 열로 만들어 주세요(열 이름이 가로 이름이 돼요). 숫자 열은 24개 이내로 해 주세요.",
      corr: "차트 유형: 상관 행렬 그래프. 관측 하나를 한 행씩 두고, 서로 비교할 값들을 숫자 열로 만들어 주세요(열 이름이 이름표가 돼요). 평균이나 합계로 요약하지 말고 원본 값 그대로 두세요. 빈 칸이 있는 행은 빼 주세요.",
      sankey: "차트 유형: 생키 다이어그램. 흐름 하나를 한 행씩 두고, 첫 번째 열에 출발 이름, 두 번째 열에 도착 이름, 세 번째 열에 크기(양수)를 적어 주세요. 같은 이름은 항상 같은 글자로 쓰고, 앞으로 되돌아가는 흐름(예: 홈 → 검색 → 홈)은 넣지 마세요.",
      radar: "차트 유형: 레이더 차트. 비교할 기준(축)을 한 행씩 첫 번째 열에 두고, 비교할 대상마다 숫자 열을 하나씩 만들어 주세요(열 이름이 범례가 돼요). 음수는 쓰지 마세요.",
      choropleth: "차트 유형: 세계 지도 단계구분도. 첫 열에 국가 이름(한글·영어·ISO 코드), 둘째 열에 숫자를 적어 주세요. 한 행이 국가 하나예요. 지도에 없는 이름은 칠해지지 않아요.",
      gantt: "차트 유형: 간트 차트. 작업을 한 행씩 두고, 첫 번째 열에 작업 이름, 두 번째 열에 시작 날짜, 세 번째 열에 종료 날짜를 YYYY-MM-DD 형식으로 적어 주세요.",
      race: "차트 유형: 바 차트 레이스. 첫 열에 시간(연도·월 등)을 오래된 것부터 적고, 나머지 열에 겨루는 항목별 숫자를 적어 주세요. 한 행이 한 시점이에요. 항목은 20개까지 쓸 수 있어요.",
    } as Record<string, string>,
  },
};

/**
 * 이용 안내(12/03 사용자: 메뉴 '요금제' → '이용 안내', Expert 카드 · '준비 중' 버튼 · Expert FAQ 삭제).
 * 비회원 · Studio 회원 두 가지만 — ① 둘 다 무료로 차트를 만들고 다운로드할 수 있다는 점을 먼저,
 * ② 가입하면 달라지는 세 가지(파일 업로드 용량 · 다운로드 해상도 · 차트 저장)를 표 하나로 비교해요.
 */
export const usagePage = {
  eyebrow: "Guide",
  title: ["비회원도 회원도", "무료로 차트를 만들어요"],
  /** 검색 설명(meta)만 */
  lead: `${brand.studio}는 회원가입 없이 무료로 차트를 만들고 다운로드할 수 있어요. 가입하면 더 큰 파일을 올리고, 더 높은 해상도로 다운로드하고, 차트를 저장할 수 있어요.`,
  plans: [
    { key: "guest", name: "비회원", price: "무료" },
    { key: "member", name: "Studio 회원", price: "무료" },
  ],
  /** ① 누구나 할 수 있는 것 */
  free: {
    title: "둘 다 무료로 할 수 있어요",
    items: [
      { icon: "chartBar", title: `차트 ${limits.liveCharts}종 만들기`, desc: "막대 · 선 · 원형 · 폭포 등" },
      { icon: "download", title: "이미지 다운로드", desc: fileTypes.image },
      { icon: "table", title: "데이터 다운로드", desc: `${fileTypes.data} 파일` },
      { icon: "shield", title: "브라우저에서 파일 처리", desc: "차트를 만드는 동안 서버로 보내지 않아요" },
    ],
  },
  /** ② 가입하면 달라지는 것 */
  compare: {
    title: ["가입하면", "이렇게 달라져요"],
    rowHead: "구분",
    rows: [
      { key: "upload", label: "파일 업로드 용량", guest: `최대 ${limits.guestMb}MB`, member: `최대 ${limits.memberMb}MB` },
      { key: "dpi", label: "다운로드 해상도", guest: `최대 ${limits.guestDpi} DPI`, member: `최대 ${limits.memberDpi} DPI` },
      { key: "save", label: "차트 저장", guest: "저장할 수 없어요", member: `${limits.storageMb}MB까지 저장하고 다시 편집` },
    ],
    cta: {
      guest: { label: "바로 차트 만들기", href: "/start" },
      member: { label: "무료로 가입하기", href: "/signup" },
      current: "이용 중",
    },
  },
  /** ③ 12/05 시작하기 1단계 튜토리얼을 페이지 안에 그대로(문구는 startPage.tutorial) */
  howTo: { title: ["이용 방법 알아보기"] },
  faqTitle: ["이용 관련", "자주 묻는 질문"],
  faq: [
    { q: "무료로 이용할 수 있나요?", a: sharedFaq.free },
    { q: "회원가입하면 어떤 기능을 이용할 수 있나요?", a: `더 큰 파일을 올리고, 더 높은 해상도로 차트를 다운로드할 수 있어요.\n${limits.storageMb}MB의 저장 공간을 사용할 수 있고, 저장한 차트는 다시 편집할 수 있어요.` },
    { q: "비회원으로 만든 차트를 저장할 수 있나요?", a: "비회원은 차트를 저장할 수 없어요.\n편집 화면에서 저장을 누른 뒤 로그인하거나 가입하면, 만들던 차트가 마이페이지에 저장돼요." },
    sharedFaq.storage,
  ],
};

export const authPage = {
  login: {
    title: "로그인",
    lead: "저장한 데이터셋과 차트를 이어서 편집하세요.",
    submit: "로그인",
    switchText: "계정이 없나요?",
    switchLink: { label: "회원가입", href: "/signup" },
  },
  signup: {
    title: "회원가입",
    lead: "만든 차트를 저장하고 언제든 다시 편집할 수 있어요.",
    submit: "회원가입",
    switchText: "이미 계정이 있나요?",
    switchLink: { label: "로그인", href: "/login" },
  },
  email: { label: "이메일", placeholder: "이메일 주소", empty: "이메일을 입력해 주세요.", invalid: "이메일 주소를 다시 확인해 주세요." },
  password: { label: "비밀번호", placeholder: "비밀번호 8자 이상 입력", empty: "비밀번호를 입력해 주세요.", short: "비밀번호는 8자 이상이어야 해요.", show: "비밀번호 보기", hide: "비밀번호 숨기기" },
  confirm: { label: "비밀번호 확인", placeholder: "비밀번호 다시 입력", mismatch: "비밀번호가 일치하지 않아요." },
  /** 메모 150: 소셜 로그인은 로그인 버튼 아래 아이콘 버튼 3칸(라벨은 화면 읽기용) · 151: '또는' 삭제 · 148: '가입 없이 시작하기' 삭제 */
  social: [
    { key: "kakao" as const, label: "카카오로 계속하기" },
    { key: "google" as const, label: "Google로 계속하기" },
    { key: "naver" as const, label: "네이버로 계속하기" },
  ],
  findPassword: "비밀번호 찾기",
  /** 12/05 MAC-Studio 이식: 비밀번호 찾기 = 팀 서비스 /reset-password · 가입 2단계 이메일 인증(팀 서비스 문구 그대로) */
  findHref: "/reset-password",
  failed: { login: "로그인하지 못했어요.", signup: "가입하지 못했어요." },
  code: {
    title: "이메일 인증",
    lead: (email: string, n: number) => `${email} 주소로 ${n}자리 인증코드를 보냈어요. 받은 코드를 입력하면 가입이 끝나요.`,
    label: "인증코드",
    length: (n: number) => `${n}자리 숫자를 입력해 주세요.`,
    left: "남은 시간",
    expired: "코드가 만료됐어요",
    resendIn: (s: number) => `${s}초 후 다시 받기`,
    resend: "코드 다시 받기",
    submit: "인증하고 가입하기",
    checking: "확인 중…",
    changeEmail: "이메일 주소 변경",
    demo: "데모 안내: 실제 이메일은 발송되지 않아요. 아래 인증코드를 입력해 주세요.",
  },
  /** 로그인 서버가 없어 이 브라우저에서만 로그인 상태를 기억해요(예시 계정) */
  done: { login: "로그인했어요.", signup: "회원가입을 마쳤어요.", logout: "로그아웃했어요." },
};

/**
 * 시작하기(메모 153: 토스 닉네임 온보딩 문법 — 가운데 질문 하나 · 부드러운 흰 칸 · 아래 알약 버튼).
 * 1 파일 올리기 → 2 데이터 확인 → 3 차트 선택 → 편집 툴(홈 첫 화면 앱 창과 같은 화면, 실제로 동작).
 */
export const startPage = {
  steps: ["파일 올리기", "데이터 확인하기", "차트 선택하기", "편집하고 다운로드하기"],
  title: ["차트로 만들 데이터를", "올려 주세요"], // 메모 320 · 모바일에서 '올려 / 주세요'로 갈라지지 않게 두 줄
  /** 검색 설명(meta)만 — 화면에서는 뺐어요(메모 154) */
  lead: "첫 번째 행에 열 이름이 있는 CSV·엑셀 파일을 준비해 주세요.",
  drop: {
    title: "파일을 여기에 끌어다 놓거나 선택해 주세요",
    meta: (mb: number) => `${fileTypes.upload} 파일 · 최대 ${mb}MB`,
    button: "파일 선택",
    over: "파일을 여기에 놓아 주세요",
  },
  /** 업로드 버튼 근처 안내(12/11 사용자 요청으로 문구 교체 — 이전 법무 확정본에서 바뀜) */
  notice: "로그인 후 차트를 저장하면 마이페이지에서 다시 확인 가능해요.\n이름, 연락처, 진료기록 등 개인을 알아볼 수 있는 정보는 제외하고 파일을 올려 주세요.",
  upload: { label: "업로드한 파일", reading: "파일을 불러오는 중이에요", remove: "파일 제거", done: "파일을 불러왔어요" },
  errors: {
    type: `${fileTypes.upload} 파일만 지원해요.\n엑셀 파일은 XLSX나 CSV로 저장한 뒤 올려 주세요.`,
    size: (member: boolean) =>
      member ? `최대 ${limits.memberMb}MB까지 올릴 수 있어요.\n파일 크기를 줄여서 다시 올려 주세요.` : `최대 ${limits.guestMb}MB까지 올릴 수 있어요.\n로그인하면 ${limits.memberMb}MB까지 올릴 수 있어요.`,
    empty: "파일에 데이터가 없어요.\n첫 번째 행에 열 이름을, 다음 행부터 데이터를 입력해 주세요.",
    rows: (n: number, max: number) => `최대 ${max.toLocaleString()}행까지 올릴 수 있어요.\n이 파일은 ${n.toLocaleString()}행이에요. 행을 줄여서 다시 올려 주세요.`,
    read: "파일을 불러오지 못했어요.\nCSV 형식으로 다시 저장한 뒤 올려 주세요.",
  },
  preview: { rows: "행", cols: "열", more8: (n: number) => `처음 8행 표시 · 전체 ${n.toLocaleString()}행`, text: "텍스트", number: "숫자" },
  next: "다음",
  back: "이전",
  /** 12/05 튜토리얼(1단계 '튜토리얼 보기') — 왼쪽은 실제 시작하기 화면을 줄인 자동 재생, 오른쪽은 단계별 방법 */
  tutorial: {
    open: "튜토리얼 보기",
    title: "MAC 사용 방법",
    url: "studiomac.co.kr/start",
    steps: [
      { title: "파일 올리기", desc: `${fileTypes.upload} 파일을 끌어다 놓거나\n‘파일 선택’을 눌러 올려 주세요.` },
      { title: "데이터 확인하기", desc: "열 이름과 데이터 유형을 확인해 주세요.\n숫자에 섞인 단위는 버튼 한 번으로 정리할 수 있어요." },
      { title: "차트 선택하기", desc: `${limits.liveCharts}종 중 만들고 싶은 차트를 선택해 주세요.\n지금 데이터로 만들 수 없는 차트는 이유를 함께 보여 드려요.` },
      { title: "차트 편집하기", desc: "제목, 색상, 축, 범례를 바꿔 보세요.\n바꾼 내용은 차트에 바로 반영돼요." },
      { title: "다운로드하기", desc: `완성한 차트는 ${fileTypes.image} 이미지로,\n데이터는 ${fileTypes.data} 파일로 다운로드할 수 있어요.` },
    ],
    prev: "이전",
    next: "다음",
    done: "직접 해 보기",
    pause: "자동 재생 멈추기",
    play: "자동 재생 시작하기",
    close: "튜토리얼 닫기",
    stepOf: (i: number, n: number) => `${n}단계 중 ${i}단계`,
    /** 그림 속 예시 — 단위가 섞인 '방문자' 열을 '숫자만 남기기'로 고치고, 막대 차트 제목 · 색상 · 격자선을 바꿔 다운로드해요 */
    demo: {
      file: "monthly_traffic.csv",
      size: 120,
      headers: ["월", "방문자", "전환수(건)"],
      rows: [
        ["1월", "1,180명", "88"],
        ["2월", "1,860명", "142"],
        ["3월", "1,490명", "109"],
        ["4월", "2,310명", "214"],
        ["5월", "2,140명", "176"],
        ["6월", "2,890명", "262"],
      ],
      defaultTitle: "월별 방문자",
      typed: "상반기 월별 방문자 수",
    },
  },
  review: {
    title: ["불러온 데이터를", "확인해 주세요"],
  },
  pick: {
    title: ["만들고 싶은 차트를", "선택해 주세요"],
    soon: "준비 중",
    needPair: "하나 이상의 숫자 열이 필요해요.",
    // QA ③: 연도가 열로 나열된 표로 바 차트 레이스를 고르면
    raceWide: "연도가 가로로 나열되어 있어요. 행과 열을 바꾸면 연도별로 재생돼요.",
    raceWideFix: "행과 열 바꾸기",
    needPositive: "0보다 큰 값이 필요해요.",
    // 12/04 새 16종(산점도 · 버블 · 상관 행렬 · 간트 · 생키)이 더 필요로 하는 열
    needTwo: "두 개 이상의 숫자 열이 필요해요.",
    needThree: "세 개 이상의 숫자 열이 필요해요.",
    needDates: "시작·종료 날짜 열이 필요해요.",
    needFlow: "출발·도착 열이 필요해요.",
    needMap: "국가 이름이나 국가 코드 열이 필요해요.",
    go: "차트 만들기", // 메모 254: '변환' 대신 하는 일 그대로
  },
  /** 2단계 데이터 확인 — 표 모양 점검(팀 서비스 데이터 확인 단계와 같은 규칙) */
  check: {
    ok: "데이터에 문제가 없어요. 바로 차트를 만들 수 있어요.", // 메모 322
    found: (n: number, blocking: boolean) => (blocking ? `수정이 필요한 항목 ${n}개` : `확인이 필요한 항목 ${n}개`),
    blocking: "표시된 문제를 수정한 뒤 진행해 주세요.",
    passable: "수정하지 않고 진행할 수 있어요.",
    fixAll: "추천 수정 모두 적용",
    undo: "실행 취소",
    fixed: (label: string) => `수정했어요 · ${label}`,
    fixedN: (n: number) => `${n}개 항목을 수정했어요.`,
    undone: "수정 전 상태로 되돌렸어요.",
    sheet: "시트 선택",
    sheetLoaded: (name: string) => `'${name}' 시트를 불러왔어요.`,
    needFix: "표시된 항목을 먼저 수정해 주세요.\n자동으로 수정할 수 없다면 원본 파일을 수정한 뒤 다시 올려 주세요.",
    types: { label: "항목", number: "숫자", text: "텍스트" },
    encoding: { title: "한글 인코딩(CP949)으로 불러왔어요", detail: "엑셀에서 저장한 한글 CSV 파일에 주로 사용되는 형식이에요.\n한글이 정상적으로 표시된다면 그대로 진행해 주세요." },
    noRows: { title: "데이터가 없어요", detail: "열 이름 아래에 데이터가 한 행 이상 있어야 해요." },
    titleRows: {
      title: (n: number) => (n === 1 ? "첫 번째 행에 별도 제목이 있어요" : `위쪽 ${n}개 행에 별도 제목이 있어요`),
      detail: (n: number) =>
        `열 이름 앞에 제목이나 설명이 포함되어 있어요.\n${ord(n + 1)} 행을 열 이름으로 지정하고 ${n === 1 ? "첫 번째 행을" : `위쪽 ${n}개 행을`} 삭제할 수 있어요.`,
      fix: (n: number) => `${ord(n + 1)} 행을 열 이름으로 사용`,
    },
    headers: {
      title: "열 이름이 비어 있거나 중복돼요",
      detail: (empty: number, dup: number) =>
        `${[empty ? `이름이 없는 열 ${empty}개` : "", dup ? `이름이 중복된 열 ${dup}개` : ""].filter(Boolean).join(", ")}가 있어요.\n차트에서 각 열을 구분할 수 있도록 이름을 수정해 주세요.`,
      fix: "열 이름 자동 설정",
    },
    emptyCols: { title: (n: number) => `비어 있는 열이 ${n}개 있어요`, detail: "데이터가 없는 열이에요.\n차트 제작에 필요하지 않은 열을 삭제할 수 있어요.", fix: "빈 열 삭제" },
    units: {
      title: "숫자에 문자나 단위가 포함되어 있어요",
      detail: (cols: string[], sample: string) =>
        `${cols.map((x) => `‘${x}’`).join(", ")} 열에 ‘${sample}’${hasBatchim(sample) ? "과" : "와"} 같은 값이 있어요.\n단위는 열 이름에 표시하고, 셀에는 숫자만 입력해 주세요.`,
      fix: "숫자만 남기기",
    },
    wide: { title: "시간 데이터가 가로로 나열되어 있어요", detail: "시간에 따른 변화를 표현하려면 연도나 월을 세로로 정리해야 해요.\n행과 열을 바꿔 데이터를 정리할 수 있어요.", fix: "행과 열 바꾸기" },
    // 12/04 팀 서비스(MAC Studio) 데이터 확인과 같은 문구
    datesOnly: { title: "날짜 열로 이루어진 표예요", detail: "시작 날짜와 종료 날짜가 있어 간트 차트를 만들 수 있어요.\n다른 차트를 만들려면 숫자 열이 필요해요." },
    noNumeric: {
      title: "차트에 사용할 숫자 열이 없어요",
      numberFirst: "첫 번째 열은 항목 이름으로 사용돼요.\n번호 열을 추가하면 기존 숫자 열을 차트에 사용할 수 있어요.",
      fix: "번호 열 추가",
      col: "번호",
      titleOther: "숫자 값이 필요해요",
      other: "차트를 만들려면 항목 이름과 하나 이상의 숫자 열이 필요해요.\n데이터 형식 안내를 참고해 파일을 수정해 주세요.",
      link: { label: actions.guide, href: "/guide/data" },
    },
    totalRow: { title: "합계 행이 있어요", detail: "맨 아래의 합계 행을 차트에 넣으면 값이 두 번 더해져 가장 큰 항목으로 그려져요.\n차트에 필요하지 않으면 삭제해 주세요.", fix: "합계 행 빼기" },
    missingMarks: {
      title: (n: number) => `'-', 'N/A' 같은 빈 값 표시가 ${n}칸 있어요`,
      detail: "숫자 열에 있는 이 표시는 빈 값으로 처리돼요.\n실제로 0이라는 뜻이면 '0으로 바꾸기'를 눌러 주세요.",
      fix: "빈 값으로 바꾸기",
      fixZero: "0으로 바꾸기",
    },
    blanks: {
      title: (n: number) => `숫자 값이 비어 있는 행이 ${n}개 있어요`,
      // 빈 값이 있는 행은 차트에서 제외돼 개수 · 평균이 달라질 수 있어 경고(주황)로 알려요
      detail: "비어 있는 값이 있는 행은 차트에서 빠져 항목 수와 평균이 실제와 달라 보일 수 있어요.\n실제 값을 입력하거나 필요하지 않은 행을 삭제해 주세요.",
      fix: "빈 값이 있는 행 삭제",
    },
    negative: { title: "음수가 포함되어 있어요", detail: "원형·도넛·파레토·트리맵·선버스트 차트에는 음수를 사용할 수 없어요.\n폭포 차트에서는 음수를 감소 값으로 표현해요." },
    dupLabels: { title: "중복된 항목 이름이 있어요", detail: "같은 항목 이름이 여러 번 사용되었어요.\n의도한 데이터라면 그대로 진행해도 괜찮아요." },
  },
  /** 편집 툴 — 옵션은 팀 서비스 MAC Studio 편집 화면과 같은 항목(12/01), 이름은 12/02 라이팅 기준(명사형) */
  editor: {
    crumb: "데이터셋",
    save: "저장",
    saveTitle: "차트를 저장하려면 로그인해 주세요",
    saveNotice: "회원가입하면 만든 차트를 저장하고,\n언제든 다시 편집할 수 있어요.",
    saved: "차트를 저장했어요.",
    /** QA S-02: 서버 저장 결과가 오기 전 */
    savedLocal: "차트를 저장하고 있어요.",
    saveAsNew: "새 차트로 저장",
    saveAsNewHint: "저장은 이 차트를 고쳐 저장해요. 원래 차트를 남기려면 '새 차트로 저장'을 눌러 주세요.",
    savingServer: "서버에도 저장하는 중이에요. 잠시만 기다려 주세요.",
    savedLink: "마이페이지에서 보기",
    /** 12/05 MAC-Studio 이식: 저장이 안 됐을 때(팀 서비스 문구 그대로) */
    saveFull: { title: `저장 공간(${limits.storageMb}MB)이 부족해요.`, detail: "마이페이지에서 사용하지 않는 데이터셋을 삭제해 주세요." },
    saveFailed: "브라우저에 저장하지 못했어요. 다시 시도해 주세요.",
    login: "로그인",
    signup: "회원가입",
    download: "다운로드",
    tabs: { chart: "차트", data: "데이터셋" },
    tabsLabel: "보기 전환",
    datasets: "데이터셋",
    newFile: "다른 파일 올리기",
    removeFile: "제거",
    kinds: "차트 유형",
    settings: "차트 설정",
    groups: { data: "데이터", title: "제목", color: "색상", bar: "막대", line: "선", round: "조각", axis: "축", legend: "범례", font: "글꼴", margin: "여백", source: "데이터 출처" },
    label: "항목 열",
    value: "값 열",
    valuesMulti: "값 열 · 최대 8개 열 선택 가능",
    error: {
      label: "오차 열(±)",
      none: "선택 안 함",
      // 오차 열을 고르지 않으면 막대만 보여요(12/03)
      pickHint: "오차 열을 선택하면 막대 위에 오차 범위가 표시돼요.",
      missing: "오차값이 담긴 열이 없어요. 표에 오차(±) 열을 추가해 주세요.",
    },
    rows: {
      label: "행 선택",
      modes: ["범위 선택", "개별 선택"],
      from: "시작 행",
      to: "마지막 행",
      picked: (n: number) => `${n}개 행 선택`,
      all: "전체 선택",
      none: "선택 해제",
      empty: "선택한 데이터가 없어요.\n차트에 사용할 행을 하나 이상 선택해 주세요.",
    },
    sort: { label: "정렬", options: ["원본 데이터 순서", "값 내림차순", "값 오름차순", "이름 오름차순", "이름 내림차순"] },
    count: { label: "표시할 항목 수", placeholder: "전체" },
    merge: { label: "같은 항목 합치기", options: ["합계", "평균", "그대로"] },
    groupRest: "6번째 항목부터 ‘기타’로 묶기",
    titleText: "제목",
    subText: "부제목",
    subPlaceholder: "부제목 입력(선택)",
    showTitle: "제목 표시",
    size: "글자 크기",
    bold: "굵게",
    align: { label: "글자 정렬", options: ["왼쪽", "가운데", "오른쪽"] },
    corner: { label: "모서리 형태", options: ["둥근 모서리", "직각 모서리"] },
    barWidth: "막대 너비",
    highlight: { label: "항목 강조", options: ["최댓값", "최솟값", "강조 안 함"] },
    curve: { label: "선 형태", options: ["곡선", "직선"] },
    points: "데이터 점 표시",
    values: "데이터 값 표시",
    grid: "격자선",
    ticks: "축 눈금",
    axisTitle: "축 제목",
    xDir: { label: "X축 글자 방향", options: ["자동", "가로", "대각선", "세로"] },
    legend: "범례 표시",
    legendPos: { label: "범례 위치", options: ["위", "아래", "오른쪽"] },
    color: "기본 색상",
    customColor: "사용자 지정",
    colorNames: ["보라", "파랑", "하늘", "청록", "초록", "자홍", "주황", "회색"],
    palette: { label: "계열별 색상", options: ["단일 색상 계열", "여러 색상"] },
    tone: "명암",
    toneEnds: ["어둡게", "밝게"],
    font: { label: "차트 전체 글꼴", options: CHART_FONTS.map((fo) => fo.label) },
    margin: { sides: ["위", "아래", "왼쪽", "오른쪽"] },
    source: { placeholder: "예: 통계청, 2025" },
    bg: { label: "배경 색상", options: [{ key: "white", label: "기본" }, { key: "grey", label: "회색" }, { key: "violet", label: "연보라" }] },
    stats: { count: "항목 수", avg: "평균값", max: "최댓값" },
    limit: "표시할 항목이 너무 많아 일부만 차트에 표시했어요.\n점 차트는 고르게 뽑아 그렸고 통계는 전체 행 기준이에요. 그 밖의 차트는 항목 수나 범위를 조정해 주세요.",
    other: "기타",
    words: { other: "기타", total: "합계", inc: "증가", dec: "감소", cum: "누적 비율", err: "오차(±)", day: "일", size: "원 크기" },
    // 12/04 새 16종 설정 — 이름은 팀 서비스(MAC Studio) 편집 화면과 같아요(괄호 앞 띄어쓰기만 이 사이트 표기)
    plus: {
      // 기본 제목 — 팀 서비스(MAC Studio chart-spec autoTitle)와 같은 규칙 · 문구. 나머지 차트는 기존처럼 '항목별 값'
      titles: {
        corr: "상관 행렬",
        map: (v: string) => `국가별 ${v}`,
        race: (l: string) => `${l}별 순위`,
        flow: (v: string) => `${v} 흐름`,
        dates: (l: string) => `${l}별 일정`,
        spread: (v: string) => `${v} 분포`,
        xy: (x: string, v: string) => `${x}별 ${v}`,
      },
      label: { grouped: "그룹 이름 열", points: "점 이름 열", flow: "출발 열", dates: "작업 이름 열", map: "국가 이름 열", race: "시간 열" },
      group: "상위 항목 열(묶음)",
      x: "가로축(X) 열",
      y: "세로축(Y) 열",
      target: "도착 열",
      start: "시작 날짜 열",
      end: "종료 날짜 열",
      flowValue: "흐름 크기 열",
      size: "원 크기 열",
      countryNames: "국가 이름 표시(값이 큰 60개까지)",
      /** 메모 332: 이름 목록은 다음 줄에서 시작 */
      unknown: (n: number) => `지도에서 찾지 못한 이름 ${n}개는 칠하지 않았어요:`,
      unitMix: "단위가 다른 열을 함께 그리면 작은 값이 보이지 않아요. 한 번에 한 가지 단위의 열만 고르는 것을 추천해요.",
      dupes: "같은 나라가 여러 행이라 합계로 합쳤어요:",
      dropped: (n: number) => `순환하거나 자기 자신으로 가는 흐름 ${n}개는 그릴 수 없어 뺐어요:`,
      pointNames: "점 이름 표시(점이 100개 이하일 때)",
      play: "재생",
      pause: "멈춤",
      frame: "시점",
      now: (t: string, i: number, n: number) => `지금 ${t}(${i}/${n}) · 이미지로 다운로드하면 지금 보이는 장면만 저장돼요.`,
      raceBars: "한 번에 보일 막대 수",
      bins: "구간 너비(비우면 자동)",
      binsAuto: "자동",
      smoothing: "곡선 부드러움(100%가 자동)",
      shapes: { box: "상자", violin: "바이올린", dot: "점", cell: "칸", flow: "흐름" },
      width: { box: "상자 너비", violin: "바이올린 너비" },
      valuesMax: (n: number) => `값 열 · 최대 ${n}개 열 선택 가능`,
      unit: "개",
    },
    grid2: {
      area: "차트에 사용할 데이터",
      rowsAll: "전체",
      rowsUnit: "행",
      labelCol: "항목",
      valueCol: "값",
      colUnit: "열",
      addCol: "열 추가",
      addRow: "행 추가",
      delRow: "행 삭제",
      newCol: "새 열",
      more: (n: number) => `처음 200행 표시 · 전체 ${n.toLocaleString()}행`,
      number: "숫자",
      text: "텍스트",
      rowTip: (n: number) => `${n}행 (클릭: 시작 행 · Shift+클릭: 마지막 행)`,
    },
    export: {
      title: "차트 다운로드",
      tabs: ["이미지", "데이터"],
      fileName: "파일 이름",
      format: "파일 형식",
      formats: ["JPG", "PNG", "TIFF"],
      formatNotes: { JPG: "작은 파일 용량", PNG: "발표 및 문서용", TIFF: "인쇄용" },
      dpi: "해상도(DPI)",
      dpiLocked: `${limits.memberDpi} DPI는 로그인하면 사용할 수 있어요`,
      dataSubmit: "CSV 다운로드",
      submit: "다운로드",
      done: "다운로드했어요.",
      close: "다운로드 창 닫기",
    },
  },
};

/**
 * 마이페이지(팀 화면 screen-08 구성: 요약 3칸 · 데이터셋 폴더 목록 · 폴더 안 차트 카드).
 * 로그인 서버가 없어 예시 데이터셋 + 이 브라우저에서 저장한 차트를 보여 줘요. 예시 값은 사이트 샘플 파일(public/samples)과 같은 표예요.
 */
/** label: 항목 열(없으면 첫 열) · value: 첫 값 열 · values: 여러 값 열(그룹·누적 차트) */
/** cols: 12/04 새 16종 차트가 고른 가로축 · 크기 · 도착 · 날짜 · 묶음 열(-1 = 고르지 않음) */
export type MyChart = { id: string; kind: ChartType; title: string; value: number; values?: number[]; label?: number; cols?: { x: number; size: number; target: number; start: number; end: number; group: number }; state?: Partial<SavedEditorState> };
export type MyDataset = { id: string; name: string; saved: string; head: string[]; rows: string[][]; charts: MyChart[]; /** QA ①: 서버에 저장되지 못해 이 브라우저에만 있는 폴더(서버 연결 모드에서만) */ localOnly?: boolean };

export const myPage = {
  title: "마이페이지",
  /** 검색 설명(meta)만 */
  lead: "데이터셋별로 저장한 차트를 모아 보고 다시 편집할 수 있어요.",
  stats: { datasets: "데이터셋", charts: "차트", storage: "저장 공간", limitMb: limits.storageMb },
  search: "데이터셋 이름으로 검색",
  /** QA S-03: 서버에서 목록을 가져오는 동안 · 실패했을 때(빈 목록처럼 보이지 않게) */
  sync: { loading: "저장한 목록을 불러오고 있어요.", retry: "다시 불러오기" },
  localOnly: { badge: "이 기기에만 저장됨", detail: "서버에 저장되지 못해 이 브라우저에만 있어요. 다른 기기에서는 보이지 않아요.", count: (n: number) => `이 기기에만 저장된 데이터셋 ${n}개는 따로 세요` },
  noResult: { title: "검색 결과가 없어요", lead: "다른 검색어로 다시 검색해 보세요." },
  newChart: "새 차트 만들기",
  edit: "편집하기",
  deleteChart: "차트 삭제",
  deleteSet: "데이터셋 삭제",
  back: "마이페이지로",
  logout: "로그아웃",
  chartsUnit: "개",
  empty: { title: "아직 저장한 데이터셋이 없어요", lead: "만든 차트를 저장하면\n데이터셋별로 모아 볼 수 있어요.", action: "차트 만들기" },
  emptySet: { title: "저장한 차트가 없어요", lead: "새 차트를 만들고 저장해 보세요.", action: "차트 만들기" },
  /** 로그인하지 않고 들어왔을 때 */
  gate: { title: "로그인하고 저장한 차트를 확인하세요", lead: "로그인하면 데이터셋별로 저장한 차트를\n언제든 다시 열어 편집할 수 있어요.", login: "로그인", signup: "회원가입" },
  confirm: {
    chart: "차트를 삭제할까요?",
    chartLead: "삭제한 차트는 복구할 수 없어요.",
    set: "데이터셋을 삭제할까요?",
    setLead: "데이터셋에 저장된 차트도 모두 삭제돼요.\n삭제한 데이터는 복구할 수 없어요.",
    ok: "삭제",
    cancel: "취소",
  },
  deleted: "삭제했어요.",
  datasets: [
    {
      id: "survey",
      name: "survey_2026.csv",
      saved: "11월 28일",
      head: ["학년", "만족도(점)", "응답(명)"],
      // 응답 합계 1,204명 = 홈 화면 survey_2026.csv(1,204행)와 같은 조사
      rows: [
        ["1학년", "4.2", "212"],
        ["2학년", "3.9", "245"],
        ["3학년", "4.5", "237"],
        ["4학년", "4.9", "260"],
        ["5학년", "4.4", "250"],
      ],
      charts: [
        { id: "s1", kind: "bar", title: "학년별 만족도(점)", value: 1 },
        { id: "s2", kind: "line", title: "학년별 응답 수", value: 2 },
        { id: "s3", kind: "pie", title: "학년별 응답 비율", value: 2 },
      ],
    },
    {
      id: "visitors",
      name: "월별_방문자.csv",
      saved: "11월 26일",
      head: ["월", "방문자(명)"],
      rows: [
        ["1월", "1180"],
        ["2월", "1860"],
        ["3월", "1490"],
        ["4월", "2310"],
        ["5월", "2140"],
        ["6월", "2890"],
      ],
      charts: [
        { id: "v1", kind: "bar", title: "월별 방문자", value: 1 },
        { id: "v2", kind: "line", title: "월별 방문자 추이", value: 1 },
      ],
    },
    {
      id: "response",
      name: "응답_정리.xlsx",
      saved: "11월 20일",
      head: ["응답", "비율(%)"],
      rows: [
        ["매우 만족", "38"],
        ["만족", "27"],
        ["보통", "20"],
        ["불만족", "15"],
      ],
      charts: [{ id: "r1", kind: "pie", title: "만족도 응답 비율", value: 1 }],
    },
  ] as MyDataset[],
};

/** 이용약관 · 개인정보처리방침(팀 서비스와 같은 임시 안내 — 정식 공개 전에 확정 문서로 바꿔요) */
export const legalPages = {
  terms: {
    eyebrow: "Terms",
    title: ["이용약관"],
    heading: "이용약관을 준비하고 있어요",
    body: ["서비스 이용약관은 정식 서비스 공개 전에 게시될 예정이에요.\n현재는 임시 안내 페이지예요."],
  },
  privacy: {
    eyebrow: "Privacy",
    title: ["개인정보처리방침"],
    heading: "개인정보처리방침",
    body: [`${policy.processing}\n${policy.storage}`],
  },
  updated: "임시 안내 · 2026년 12월",
  back: { label: actions.home, href: "/" },
};
