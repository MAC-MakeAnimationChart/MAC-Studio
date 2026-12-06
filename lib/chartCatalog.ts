/**
 * chartCatalog — MAC Studio 차트 28종(팀 서비스 macstudio-nine.vercel.app '지원하는 차트'와 같은 이름·분류·순서).
 * 지금 바로 만들 수 있는 12종(live)과 준비 중 16종. 차트 목록 · 시작하기 차트 선택 · 편집 툴이 모두 이 목록 하나를 써요.
 *
 * needs — 편집 툴·차트 선택에서 쓰는 조건
 *  - multi: 숫자 열 여러 개가 계열(색) 하나씩(최대 8개)
 *  - error: 오차(±) 열을 따로 골라요
 *  - positive: 음수를 쓸 수 없어요(원형·도넛·파레토)
 *  - sort: 정렬을 고를 수 있어요(시간 순서가 중요한 선·면적·폭포는 원본 데이터 순서)
 *  - autoSort: 큰 순서로 자동 정렬(파레토)
 */
export type ChartType =
  | "bar"
  | "groupBar"
  | "stackBar"
  | "stack100"
  | "errorBar"
  | "waterfall"
  | "pareto"
  | "line"
  | "area"
  | "stackArea"
  | "pie"
  | "donut"
  | PlusType;

/** 12/04: 새로 그린 16종(DataChartPlus) — 계산 방식은 팀 서비스(MAC Studio) 차트와 같아요 */
export type PlusType =
  | "histogram"
  | "density"
  | "box"
  | "violin"
  | "strip"
  | "scatter"
  | "bubble"
  | "heatmap"
  | "corr"
  | "radar"
  | "gantt"
  | "sankey"
  | "race"
  | "choropleth"
  | "treemap"
  | "sunburst";

export type ChartFamily = "bar" | "line" | "pie" | "dist" | "rel" | "etc";

export type CatalogItem = {
  id: string;
  name: string;
  en: string;
  family: ChartFamily;
  /** 차트 선택 · 차트 목록 · 홈 차트 소개 카드의 한 줄 설명(메모 316: 무엇을 확인할 수 있는지 중심) */
  desc: string;
  /** 만들 수 있는 차트면 편집 툴의 종류 */
  type?: ChartType;
  /** 데이터 형식 안내 — 필요한 데이터 · 활용 예시(메모 311·317, 문장마다 줄 바꿈) */
  shape?: string;
  fits?: string;
};

export const FAMILIES: { key: ChartFamily; name: string }[] = [
  { key: "bar", name: "비교" },
  { key: "line", name: "추세" },
  { key: "pie", name: "비율·구성" },
  { key: "dist", name: "분포" },
  { key: "rel", name: "관계" },
  { key: "etc", name: "기타" },
];

export const CATALOG: CatalogItem[] = [
  {
    id: "bar",
    type: "bar",
    family: "bar",
    name: "막대 차트",
    en: "Bar chart",
    desc: "항목별 값의 크기 비교",
    shape: "항목 이름과 숫자 열이 필요해요.\n항목별 값을 하나의 막대로 표현해요.",
    fits: "선택지별 응답 수, 과목별 시험 점수",
  },
  {
    id: "groupBar",
    type: "groupBar",
    family: "bar",
    name: "그룹 막대 차트",
    en: "Grouped bar chart",
    desc: "항목별 여러 값 비교",
    shape: "항목 이름과 여러 숫자 열이 필요해요.\n최대 8개의 숫자 열을 선택해 나란히 비교할 수 있어요.",
    fits: "학년별 수업·과제 만족도, 브랜드별 연간 매출",
  },
  {
    id: "stackBar",
    type: "stackBar",
    family: "bar",
    name: "누적 막대 차트",
    en: "Stacked bar chart",
    desc: "항목별 합계와 구성 비교",
    shape: "항목 이름과 여러 숫자 열이 필요해요.\n최대 8개의 값을 쌓아 합계와 구성을 보여 줘요.",
    fits: "학년별 응답자 구성, 월별 생활비 지출 구성",
  },
  {
    id: "stack100",
    type: "stack100",
    family: "bar",
    name: "100% 누적 막대 차트",
    en: "100% stacked bar chart",
    desc: "항목별 구성 비율 비교",
    shape: "항목 이름과 여러 숫자 열이 필요해요.\n전체 값을 100%로 환산해 구성 비율을 보여 줘요.\n음수는 0으로 계산해요.",
    fits: "학년별 선호 플랫폼 비율, 연령대별 응답 비율",
  },
  {
    id: "errorBar",
    type: "errorBar",
    family: "bar",
    name: "오차 막대 차트",
    en: "Bar chart with error bars",
    desc: "평균값과 오차 범위 비교",
    shape: "항목 이름, 평균값, 오차값이 필요해요.\n편집 화면에서 오차값이 담긴 열을 선택할 수 있어요.",
    fits: "실험군별 평균 점수와 표준편차",
  },
  {
    id: "waterfall",
    type: "waterfall",
    family: "bar",
    name: "폭포 차트",
    en: "Waterfall chart",
    desc: "값의 증감 과정과 최종 합계",
    shape: "항목 이름과 증감값이 필요해요.\n값의 증가와 감소 과정을 보여 주며, 최종 합계는 자동으로 계산해요.\n합계 행은 제외해 주세요.",
    fits: "동아리 예산 증감, 한 달 생활비 수입과 지출",
  },
  {
    id: "pareto",
    type: "pareto",
    family: "bar",
    name: "파레토 차트",
    en: "Pareto chart",
    desc: "항목별 순위와 누적 비율",
    shape: "항목 이름과 숫자 열이 필요해요.\n값이 큰 순서대로 정렬하고 누적 비율을 함께 보여 줘요.\n음수는 사용할 수 없어요.",
    fits: "불편 사항별 응답 수, 고객 불만 유형별 건수",
  },
  {
    id: "line",
    type: "line",
    family: "line",
    name: "선 차트",
    en: "Line chart",
    desc: "시간에 따른 데이터 변화",
    shape: "시간 데이터와 숫자 열이 필요해요.\n시간 데이터는 오래된 순서부터 정렬해 주세요.",
    fits: "연도별 시장 규모, 월별 앱 이용자 수",
  },
  {
    id: "area",
    type: "area",
    family: "line",
    name: "면적 차트",
    en: "Area chart",
    desc: "시간에 따른 값의 크기와 변화",
    shape: "시간 데이터와 숫자 열이 필요해요.\n시간에 따른 값의 크기와 변화를 면적으로 표현해요.",
    fits: "월별 도서관 이용자 수, 주차별 공부 시간",
  },
  {
    id: "stackArea",
    type: "stackArea",
    family: "line",
    name: "누적 면적 차트",
    en: "Stacked area chart",
    desc: "시간에 따른 합계와 구성 변화",
    shape: "시간 데이터와 여러 숫자 열이 필요해요.\n각 값을 쌓아 전체 크기와 구성의 변화를 보여 줘요.\n음수는 0으로 계산해요.",
    fits: "플랫폼별 연간 이용자 수, 월별 지출 항목 구성",
  },
  {
    id: "pie",
    type: "pie",
    family: "pie",
    name: "원형 차트",
    en: "Pie chart",
    desc: "전체에서 각 항목이 차지하는 비율",
    shape: "항목 이름과 숫자 열이 필요해요.\n전체에서 각 항목이 차지하는 비율을 보여 줘요.\n항목은 10개 내외를 권장하며, 음수는 사용할 수 없어요.",
    fits: "설문 응답 비율, 동아리 예산 구성",
  },
  {
    id: "donut",
    type: "donut",
    family: "pie",
    name: "도넛 차트",
    en: "Donut chart",
    desc: "항목별 비율과 전체 합계",
    shape: "항목 이름과 숫자 열이 필요해요.\n각 항목의 비율과 전체 합계를 한눈에 보여 줘요.\n음수는 사용할 수 없어요.",
    fits: "응답자의 학년별 비율, 한 달 생활비 구성",
  },
  // 12/04 새 16종 데이터 형식 안내: 필요한 데이터(shape)는 기존 12종 문체로 쓴 초안(확인 필요), 활용 예시(fits)는 팀 서비스 안내와 같은 예시
  { id: "treemap", type: "treemap", family: "pie", name: "트리맵", en: "Treemap", desc: "상자 크기로 보는 항목별 비율", shape: "항목 이름과 숫자 열이 필요해요.\n값이 클수록 상자가 커지고, 상위 항목 열을 추가하면 같은 그룹끼리 묶어서 보여 줘요.\n0 이하의 값은 표시하지 않아요.", fits: "산업별·기업별 매출, 단과대별·학과별 인원" },
  { id: "sunburst", type: "sunburst", family: "pie", name: "선버스트 차트", en: "Sunburst chart", desc: "상위 분류와 세부 항목의 비율", shape: "항목 이름과 숫자 열이 필요해요.\n상위 항목 열을 추가하면 안쪽 고리에는 상위 항목을, 바깥쪽 고리에는 세부 항목의 비율을 보여 줘요.\n0 이하의 값은 표시하지 않아요.", fits: "단과대별·학과별 응답 수, 분류별·제품별 매출" },
  { id: "histogram", type: "histogram", family: "dist", name: "히스토그램", en: "Histogram", desc: "구간별 데이터 분포", shape: "숫자 열 하나가 필요해요.\n값을 일정한 구간으로 나누고, 각 구간에 속하는 데이터의 개수를 보여 줘요.\n원본 값을 한 행에 하나씩 입력해 주세요.", fits: "시험 점수 분포, 응답자 나이 분포" },
  { id: "density", type: "density", family: "dist", name: "밀도 그래프", en: "Density plot", desc: "데이터가 많이 모여 있는 구간과 분포", shape: "숫자 열 하나가 필요해요.\n데이터가 어느 구간에 많이 모여 있는지 부드러운 곡선으로 보여 줘요.\n원본 값을 한 행에 하나씩 입력해 주세요.", fits: "시험 점수 분포, 하루 수면 시간 분포" },
  { id: "box", type: "box", family: "dist", name: "박스 플롯", en: "Box plot", desc: "중앙값과 데이터 분포 범위", shape: "그룹 이름과 숫자 열이 필요해요.\n그룹별 중앙값, 사분위수, 이상치를 비교할 수 있어요.\n같은 그룹에 속하는 값은 그룹 이름을 반복해서 입력해 주세요.", fits: "반별 시험 점수, 학년별 하루 공부 시간" },
  { id: "violin", type: "violin", family: "dist", name: "바이올린 플롯", en: "Violin plot", desc: "데이터의 분포와 밀도", shape: "그룹 이름과 숫자 열이 필요해요.\n값이 많이 모인 구간은 넓게, 적게 모인 구간은 좁게 보여 줘요.\n같은 그룹에 속하는 값은 그룹 이름을 반복해서 입력해 주세요.", fits: "반별 시험 점수, 학년별 SNS 이용 시간" },
  { id: "strip", type: "strip", family: "dist", name: "스트립 플롯", en: "Strip plot", desc: "개별 데이터 값과 분포", shape: "그룹 이름과 숫자 열이 필요해요.\n각각의 값을 점으로 표시해 그룹별 데이터 분포를 보여 줘요.\n같은 그룹에 속하는 값은 그룹 이름을 반복해서 입력해 주세요.", fits: "반별 시험 점수, 실험군별 측정값" },
  { id: "scatter", type: "scatter", family: "rel", name: "산점도", en: "Scatter plot", desc: "두 수치 사이의 관계", shape: "점 이름과 숫자 열 2개가 필요해요.\n두 값을 가로축과 세로축에 배치해 서로 어떤 관계가 있는지 보여 줘요.\n빈칸이 있는 행은 제외해요.", fits: "공부 시간과 시험 점수, 광고비와 매출" },
  { id: "bubble", type: "bubble", family: "rel", name: "버블 차트", en: "Bubble chart", desc: "세 수치 사이의 관계", shape: "점 이름과 숫자 열 3개가 필요해요.\n가로축, 세로축, 원의 크기로 세 값의 관계를 보여 줘요.\n원의 크기가 0 이하이거나 빈칸이 있는 행은 제외해요.", fits: "제품별 가격·만족도·리뷰 수, 국가별 소득·수명·인구" },
  { id: "heatmap", type: "heatmap", family: "rel", name: "히트맵", en: "Heatmap", desc: "색상으로 비교하는 값의 크기", shape: "행 이름과 여러 개의 숫자 열이 필요해요.\n값의 크기를 색의 진하기로 표현해 데이터의 차이를 보여 줘요.\n숫자 열은 최대 24개까지 선택할 수 있어요.", fits: "요일·시간대별 도서관 이용자 수, 과목별 주차별 출석률" },
  { id: "corr", type: "corr", family: "rel", name: "상관 행렬 그래프", en: "Correlation matrix plot", desc: "여러 숫자 열의 상관관계", shape: "여러 개의 숫자 열이 필요해요.\n각 열의 값이 서로 얼마나 관련되어 있는지 -1부터 1까지의 숫자로 보여 줘요.\n숫자가 빠진 행은 제외해요.", fits: "학생별 과목 점수, 설문 문항별 응답 점수" },
  { id: "sankey", type: "sankey", family: "etc", name: "생키 다이어그램", en: "Sankey diagram", desc: "데이터의 흐름과 이동량", shape: "출발 항목, 도착 항목, 숫자 열이 필요해요.\n값이 클수록 흐름을 나타내는 선이 굵어져요.\n되돌아가는 흐름과 0 이하의 값은 표시하지 않아요.", fits: "전공별 졸업 후 진로, 예산 항목별 지출 흐름" },
  { id: "radar", type: "radar", family: "etc", name: "레이더 차트", en: "Radar chart", desc: "여러 평가 항목의 균형과 차이", shape: "항목 이름과 숫자 열이 필요해요.\n항목별로 축을 만들고 각 값을 연결해 다각형으로 보여 줘요.\n축은 3~10개를 권장하며, 음수는 0으로 표시해요.", fits: "서비스별 기능 평가, 팀원별 역량 비교" },
  { id: "choropleth", type: "choropleth", family: "etc", name: "세계 지도 단계구분도", en: "World choropleth map", desc: "국가별 데이터 비교", shape: "국가 이름과 숫자 열이 필요해요.\n값이 클수록 지도에서 국가의 색이 진해져요.\n국가 이름은 한글, 영어, ISO 코드로 입력할 수 있어요.", fits: "국가별 유학생 수, 국가별 인터넷 이용률" },
  { id: "gantt", type: "gantt", family: "etc", name: "간트 차트", en: "Gantt chart", desc: "작업별 일정과 진행 기간", shape: "작업 이름, 시작 날짜, 종료 날짜가 필요해요.\n각 작업의 시작부터 종료까지의 기간을 막대로 보여 줘요.\n날짜가 비어 있거나 읽을 수 없는 행은 제외해요.", fits: "팀플 일정, 공모전 준비 일정" },
  { id: "race", type: "race", family: "etc", name: "바 차트 레이스", en: "Bar chart race", desc: "시간에 따른 순위 변화", shape: "시간 데이터와 여러 개의 숫자 열이 필요해요.\n시간에 따라 순위가 바뀌는 모습을 움직이는 막대 차트로 보여 줘요.\n이미지로 다운로드하면 화면에 보이는 장면만 저장돼요.", fits: "도시별 연간 인구, 앱별 연간 다운로드 수" },
];

export const LIVE = CATALOG.filter((c) => c.type);
export const TOTAL = CATALOG.length;

/**
 * 12/04 새 16종의 조건(팀 서비스 supports와 같은 뜻)
 *  - obs: 한 줄이 관측값 하나 — grouped(항목 열 = 묶음) · pooled(항목 열 안 씀) · points(한 줄 = 점·작업·흐름 하나)
 *  - xy: 가로축 숫자 열을 따로 골라요 · size: 원 크기 숫자 열 · dates: 시작 · 종료 날짜 열 · flow: 도착 열 · group: 상위 항목 열
 *  - max: 고를 수 있는 숫자 열 수(기본 8) · race: 행 = 시점(재생) · map: 항목 열 = 국가 이름 · bins: 구간 너비 · smooth: 곡선 부드러움
 */
export type Needs = {
  multi?: boolean;
  error?: boolean;
  positive?: boolean;
  sort?: boolean;
  autoSort?: boolean;
  legend?: boolean;
  obs?: "grouped" | "pooled" | "points";
  xy?: boolean;
  size?: boolean;
  dates?: boolean;
  flow?: boolean;
  group?: boolean;
  max?: number;
  race?: boolean;
  map?: boolean;
  bins?: boolean;
  smooth?: boolean;
};
export const NEEDS: Record<ChartType, Needs> = {
  bar: { sort: true },
  groupBar: { multi: true, sort: true, legend: true },
  stackBar: { multi: true, sort: true, legend: true },
  stack100: { multi: true, positive: true, sort: true, legend: true },
  errorBar: { error: true, sort: true },
  waterfall: { legend: true },
  pareto: { positive: true, autoSort: true, legend: true },
  line: {},
  area: {},
  stackArea: { multi: true, positive: true, legend: true },
  pie: { positive: true, sort: true, legend: true },
  donut: { positive: true, sort: true, legend: true },
  histogram: { obs: "pooled", bins: true },
  density: { obs: "pooled", smooth: true },
  box: { obs: "grouped" },
  violin: { obs: "grouped", smooth: true },
  strip: { obs: "grouped" },
  scatter: { obs: "points", xy: true },
  bubble: { obs: "points", xy: true, size: true, legend: true },
  heatmap: { multi: true, max: 24, sort: true, legend: true },
  corr: { multi: true, max: 24, obs: "pooled", legend: true },
  radar: { multi: true, legend: true },
  gantt: { obs: "points", dates: true },
  sankey: { obs: "points", flow: true },
  race: { multi: true, max: 20, race: true },
  choropleth: { obs: "points", map: true, legend: true },
  treemap: { group: true, positive: true, sort: true, legend: true },
  sunburst: { group: true, positive: true, sort: true, legend: true },
};

export const typeName = (t: ChartType) => CATALOG.find((c) => c.type === t)?.name ?? "";
export const isBarType = (t: ChartType) => t === "bar" || t === "groupBar" || t === "stackBar" || t === "stack100" || t === "errorBar" || t === "waterfall" || t === "pareto";
export const isRound = (t: ChartType) => t === "pie" || t === "donut";

/** 편집 툴 왼쪽 판·차트 선택에서 쓰는 분류별 묶음 */
export const byFamily = (items = CATALOG) =>
  FAMILIES.map((f) => ({ ...f, items: items.filter((i) => i.family === f.key) })).filter((g) => g.items.length > 0);

/** 차트 선택 미리보기·차트 목록 카드에 쓰는 샘플(사이트 샘플 파일 monthly_traffic.csv · response_share.csv와 같은 값) */
export const SAMPLE = {
  months: ["1월", "2월", "3월", "4월", "5월", "6월"],
  visitors: [1180, 1860, 1490, 2310, 2140, 2890],
  conversions: [88, 142, 109, 214, 176, 262],
  channels: { names: ["검색", "광고", "추천"], values: [[620, 980, 760, 1120, 1040, 1380], [380, 560, 470, 760, 690, 920], [180, 320, 260, 430, 410, 590]] },
  share: { labels: ["검색", "광고", "추천", "직접"], values: [45, 25, 18, 12] },
  scores: { labels: ["A반", "B반", "C반", "D반"], values: [72, 81, 76, 88], errors: [6, 4, 7, 3] },
  cash: { labels: ["기초", "매출", "원가", "인건비", "기타 수익", "세금"], values: [1200, 2600, -1400, -800, 450, -300] },
  defects: { labels: ["긁힘", "찍힘", "변색", "치수", "기타"], values: [142, 88, 41, 22, 9] },
};

/** 새 16종 예시 = 팀 서비스(MAC Studio) 예시 표와 같은 값(lib/sample-data.ts) */
const CLASS_SCORES: Record<string, number[]> = {
  A반: [59, 62, 69, 70, 73, 73, 73, 74, 74, 75, 75, 76, 76, 77, 77, 78, 79, 79, 79, 80, 80, 81, 82, 83, 83, 87, 89, 89, 90, 91],
  B반: [51, 52, 52, 52, 52, 55, 57, 57, 57, 58, 60, 60, 60, 61, 63, 78, 81, 81, 82, 82, 83, 84, 85, 85, 86, 86, 87, 89, 89, 90],
  C반: [59, 62, 63, 63, 64, 70, 71, 72, 75, 76, 76, 77, 77, 78, 78, 79, 80, 81, 83, 83, 85, 86, 86, 87, 87, 87, 90, 90, 90, 91],
};
export const SAMPLE_PLUS = {
  scores: { labels: Object.entries(CLASS_SCORES).flatMap(([k, v]) => v.map(() => k)), values: Object.values(CLASS_SCORES).flat() },
  points: {
    labels: ["A", "B", "C", "D", "E", "F", "G", "H"],
    x: [100, 180, 240, 320, 90, 150, 280, 60],
    y: [520, 760, 940, 1350, 380, 640, 1100, 300],
    size: [300, 520, 410, 800, 150, 360, 620, 120],
  },
  week: { labels: ["월", "화", "수", "목", "금", "토", "일"], names: ["오전", "오후", "저녁"], values: [[120, 140, 130, 150, 160, 90, 70], [340, 360, 380, 390, 420, 310, 250], [210, 230, 250, 270, 360, 450, 380]] },
  skills: { labels: ["기획", "디자인", "개발", "소통", "문서화"], names: ["팀원 A", "팀원 B"], values: [[80, 65, 90, 70, 60], [60, 85, 55, 90, 75]] },
  schedule: {
    labels: ["기획", "디자인", "개발", "테스트", "출시"],
    starts: ["2026-01-05", "2026-01-19", "2026-02-09", "2026-03-23", "2026-04-20"],
    ends: ["2026-01-23", "2026-02-13", "2026-04-03", "2026-04-17", "2026-04-24"],
  },
  flow: { from: ["검색", "광고", "추천", "홈", "홈", "스튜디오", "스튜디오"], to: ["홈", "홈", "홈", "스튜디오", "이탈", "저장", "이탈"], values: [600, 350, 250, 700, 500, 300, 400] },
  countries: { labels: ["대한민국", "미국", "일본", "중국", "독일", "영국", "프랑스", "브라질", "인도", "호주"], values: [5200, 3100, 2400, 1800, 900, 850, 700, 450, 1200, 380] },
  sales: { groups: ["전자", "전자", "전자", "의류", "의류", "식품", "식품"], labels: ["스마트폰", "노트북", "이어폰", "상의", "하의", "음료", "과자"], values: [420, 310, 120, 260, 180, 150, 90] },
  cities: { labels: ["2018", "2019", "2020", "2021", "2022", "2023"], names: ["서울", "부산", "대구", "인천"], values: [[970, 965, 960, 950, 942, 935], [340, 337, 335, 332, 329, 327], [245, 243, 240, 238, 236, 234], [295, 296, 297, 298, 300, 301]] },
};
const utcDay = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
};

export type Sample = {
  labels: string[];
  series: { name: string; values: number[] }[];
  errors?: number[];
  valueName: string;
  x?: number[];
  xName?: string;
  sizes?: number[];
  sizeName?: string;
  starts?: number[];
  ends?: number[];
  targets?: string[];
  groups?: string[];
};

/** 차트 종류별 예시 그림 데이터(차트 선택 미리보기 · 차트 목록 카드) */
export function samplePreview(t: ChartType): Sample {
  const S = SAMPLE;
  const P = SAMPLE_PLUS;
  switch (t) {
    case "histogram":
    case "density":
    case "box":
    case "violin":
    case "strip":
      return { labels: P.scores.labels, series: [{ name: "점수", values: P.scores.values }], valueName: "점수" };
    case "scatter":
    case "bubble":
      return { labels: P.points.labels, series: [{ name: "매출(만원)", values: P.points.y }], valueName: "매출(만원)", x: P.points.x, xName: "광고비(만원)", sizes: P.points.size, sizeName: "고객 수(명)" };
    case "heatmap":
    case "corr":
      return { labels: P.week.labels, series: P.week.names.map((name, i) => ({ name, values: P.week.values[i] })), valueName: "방문자(명)" };
    case "radar":
      return { labels: P.skills.labels, series: P.skills.names.map((name, i) => ({ name, values: P.skills.values[i] })), valueName: "역량" };
    case "gantt":
      return { labels: P.schedule.labels, series: [{ name: "작업", values: P.schedule.labels.map(() => 0) }], valueName: "작업", starts: P.schedule.starts.map(utcDay), ends: P.schedule.ends.map(utcDay) };
    case "sankey":
      return { labels: P.flow.from, targets: P.flow.to, series: [{ name: "방문자(명)", values: P.flow.values }], valueName: "방문자(명)" };
    case "race":
      return { labels: P.cities.labels, series: P.cities.names.map((name, i) => ({ name, values: P.cities.values[i] })), valueName: "인구(만 명)" };
    case "choropleth":
      return { labels: P.countries.labels, series: [{ name: "사용자(명)", values: P.countries.values }], valueName: "사용자(명)" };
    case "treemap":
    case "sunburst":
      return { labels: P.sales.labels, groups: P.sales.groups, series: [{ name: "매출(만원)", values: P.sales.values }], valueName: "매출(만원)" };
    case "groupBar":
    case "stackBar":
    case "stack100":
    case "stackArea":
      return { labels: S.months, series: S.channels.names.map((name, i) => ({ name, values: S.channels.values[i] })), valueName: "방문자(명)" };
    case "errorBar":
      return { labels: S.scores.labels, series: [{ name: "평균 점수", values: S.scores.values }], errors: S.scores.errors, valueName: "평균 점수" };
    case "waterfall":
      return { labels: S.cash.labels, series: [{ name: "증감(만원)", values: S.cash.values }], valueName: "증감(만원)" };
    case "pareto":
      return { labels: S.defects.labels, series: [{ name: "불량 건수", values: S.defects.values }], valueName: "불량 건수" };
    case "pie":
    case "donut":
      return { labels: S.share.labels, series: [{ name: "비율(%)", values: S.share.values }], valueName: "비율(%)" };
    default:
      return { labels: S.months, series: [{ name: "방문자(명)", values: S.visitors }], valueName: "방문자(명)" };
  }
}
