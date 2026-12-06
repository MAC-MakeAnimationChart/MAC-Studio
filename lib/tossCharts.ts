/**
 * 토스 파트 문법의 예시 차트 데이터(메모 79) — 회색 판 안 흰 카드 · 회색 작은 라벨 · 굵은 숫자 · 강조 한 개만 브랜드색, 나머지는 회색.
 * 히어로 3D 카드(캔버스)와 차트 카드(SVG)가 같이 써요. 값은 화면 예시일 뿐 실제 통계가 아니에요.
 */
export type TossKind = "bar" | "line" | "pie" | "group" | "area" | "donut" | "hbar" | "dots";

export const TOSS_DATA: Record<
  TossKind,
  { label: string; alt: string; value: string; chip?: string; data: number[]; data2?: number[]; ticks?: string[]; hi?: number; names?: string[]; total?: string }
> = {
  bar: { label: "학년별 만족도", alt: "학년별 만족도를 나타낸 막대 차트", value: "4.9점", data: [0.84, 0.78, 0.9, 0.98, 0.88], hi: 3, ticks: ["1", "2", "3", "4", "5"] },
  line: { label: "주간 이용 시간", alt: "주간 이용 시간의 변화를 나타낸 선 차트", value: "18시간", chip: "+12%", data: [0.3, 0.42, 0.36, 0.55, 0.5, 0.72, 0.86] },
  pie: { label: "응답 비율", alt: "응답 항목별 비율을 나타낸 원형 차트", value: "38%", data: [38, 27, 20, 15], names: ["매우 만족", "만족", "보통"] },
  group: { label: "집단별 평균", alt: "집단별 평균값을 비교한 그룹 막대 차트", value: "B 4.2점", data: [0.5, 0.44, 0.6, 0.52], data2: [0.62, 0.7, 0.66, 0.8], names: ["A", "B"] },
  area: { label: "누적 응답 수", alt: "누적 응답 수를 나타낸 누적 면적 차트", value: "1,204명", data: [0.16, 0.22, 0.3, 0.38, 0.47, 0.56, 0.66], data2: [0.08, 0.1, 0.14, 0.18, 0.22, 0.27, 0.32] },
  // 12/03: 원형 카드처럼 위 숫자 = 가장 큰 항목 비율, 범례 3개, 가운데 구멍 = 합계
  donut: { label: "응답자 구성", alt: "응답자 구성 비율과 합계를 나타낸 도넛 차트", value: "42%", data: [42, 26, 18, 14], names: ["학부생", "대학원생", "교직원"], total: "1,204명" },
  hbar: { label: "많이 쓰는 도구", alt: "많이 쓰는 도구를 나타낸 가로 막대 차트", value: "스프레드시트", data: [0.92, 0.68, 0.46, 0.3] },
  dots: { label: "월별 변화", alt: "월별 변화를 나타낸 점 차트", value: "+24%", data: [0.34, 0.4, 0.38, 0.5, 0.58, 0.66] },
};

/** 부드러운 곡선 경로 — 단조 3차 보간: 극값에서 기울기 0이라 이웃 점 사이 값을 넘지 않아요(QA C-06) */
export function smoothPath(pts: [number, number][]) {
  if (pts.length < 2) return "";
  const f = (v: number) => v.toFixed(2);
  const n = pts.length;
  if (n === 2) return `M${f(pts[0][0])} ${f(pts[0][1])} L${f(pts[1][0])} ${f(pts[1][1])}`;
  const dx: number[] = [];
  const s: number[] = [];
  const m: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    dx[i] = pts[i + 1][0] - pts[i][0] || 1e-6;
    s[i] = (pts[i + 1][1] - pts[i][1]) / dx[i];
  }
  m[0] = s[0];
  m[n - 1] = s[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = s[i - 1] * s[i] <= 0 ? 0 : (3 * (dx[i - 1] + dx[i])) / ((2 * dx[i] + dx[i - 1]) / s[i - 1] + (dx[i] + 2 * dx[i - 1]) / s[i]);
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i] / 3;
    d += ` C${f(pts[i][0] + h)} ${f(pts[i][1] + m[i] * h)} ${f(pts[i + 1][0] - h)} ${f(pts[i + 1][1] - m[i + 1] * h)} ${f(pts[i + 1][0])} ${f(pts[i + 1][1])}`;
  }
  return d;
}
