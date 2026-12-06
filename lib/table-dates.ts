/**
 * 날짜 칸 읽기 — 팀 서비스(MAC Studio lib/dates.ts)와 같은 규칙.
 * 2026-01-05 · 2026/1/5 · 2026.01.05 · 2026. 1. 5.(엑셀 날짜) · 2026년 1월 5일. 날짜 뒤 시간은 무시해요.
 * 하루를 UTC 밀리초로 돌려줘서 시간대 · 서머타임이 날짜를 밀지 않아요.
 */
export const DAY_MS = 86_400_000;

export function parseDate(text: string | undefined): number | null {
  // QA D-08: 일이 없는 연-월('2026-01' · '2026/1' · '2026년 1월' · '2026.05')은 그 달 1일로 봐요('.'은 소수와 헷갈려 월을 두 자리로 쓸 때만)
  const ym = /^\s*(\d{4})\s*(?:[-/]\s*(\d{1,2})|년\s*(\d{1,2})\s*월?|\.(\d{2}))\s*$/.exec(text ?? "");
  if (ym) {
    const mo = Number(ym[2] ?? ym[3] ?? ym[4]);
    if (mo >= 1 && mo <= 12) return Date.UTC(Number(ym[1]), mo - 1, 1);
  }
  const m = /^\s*(\d{4})\s*[-./년]\s*(\d{1,2})\s*[-./월]\s*(\d{1,2})/.exec(text ?? "");
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const ms = Date.UTC(y, mo - 1, d);
  const back = new Date(ms);
  // 2026-02-31이 3월 3일로 바뀌지 않게
  return back.getUTCFullYear() === y && back.getUTCMonth() === mo - 1 && back.getUTCDate() === d ? ms : null;
}

/** 채워진 칸의 절반 넘게 날짜인 열(오타 한두 칸은 괜찮아요 — 읽지 못한 행만 차트에서 빠져요) */
export function dateColumns(rows: string[][], width: number): number[] {
  return Array.from({ length: width }, (_, i) => i).filter((i) => {
    const cells = rows.map((r) => r[i] ?? "").filter((c) => c.trim() !== "");
    return cells.length > 0 && cells.filter((c) => parseDate(c) !== null).length * 2 > cells.length;
  });
}
