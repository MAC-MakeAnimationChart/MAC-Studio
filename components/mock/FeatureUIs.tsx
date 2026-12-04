import { ChartGlyph } from "@/components/ui/ChartGlyph";
import { Icon } from "@/components/ui/Icon";
import type { ChartType } from "@/lib/chartCatalog";
import { MiniChart } from "./MiniChart";
import { startPage } from "@/content/pages";

const ed = startPage.editor;
const sp = startPage;

/** 기능 섹션 가운데 화면들 — t(0~1)는 스크롤 진행도. 정지 상태는 t=1. */

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));

/* 1. 업로드 → 표 읽기 (graphy.app 첫 연출 문법: 파일을 끌어와 입력 막대에 놓으면 막대가 패널로 커지며 표가 채워져요) */
const COLS = [
  { name: "응답자", type: sp.check.types.label },
  { name: "학년", type: "숫자" },
  { name: "만족도", type: "숫자" },
  { name: "이용 시간", type: "숫자" },
];
const ROWS = [
  ["R-001", "3", "4.5", "12.4"],
  ["R-002", "1", "3.8", "6.1"],
  ["R-003", "4", "4.9", "18.2"],
  ["R-004", "2", "4.1", "9.7"],
  ["R-005", "3", "3.6", "7.3"],
];
const easeIO = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

export function UploadUI({ t }: { t: number }) {
  const enter = seg(t, 0, 0.1); // 파일·커서 등장
  const drag = easeIO(seg(t, 0.1, 0.32)); // 막대 쪽으로 끌고 옴
  const over = t > 0.25 && t < 0.4; // 막대 위: 강조
  const drop = seg(t, 0.32, 0.4); // 놓기
  const leave = seg(t, 0.38, 0.5); // 커서가 비켜남
  const grow = easeIO(seg(t, 0.4, 0.6)); // 막대 → 패널
  const fill = seg(t, 0.6, 0.86); // 값 채우기
  const done = t > 0.86;
  const filledRows = Math.floor(fill * (ROWS.length + 0.999));
  return (
    <div className="relative h-(--upload-h) w-full">
      {/* 입력 막대 → 패널 */}
      <div
        className="absolute inset-x-0 bottom-0 overflow-hidden rounded-xl bg-bg-inverse text-text-on-inverse shadow-[var(--shadow-float)]"
        style={{ height: `calc(var(--control-lg) + 16px + (var(--upload-h) - var(--control-lg) - 16px) * ${grow})` }}
      >
        <div className="absolute inset-x-4 top-4 bottom-(--control-lg) flex flex-col gap-3 pb-4" style={{ opacity: seg(grow, 0.5, 1) }}>
          <div className="flex items-center gap-2 text-caption">
            <Icon name="table" size={16} className="text-violet-200" />
            <span className="shrink-0 text-text-on-inverse">survey_2026.csv</span>
            <span className="min-w-0 truncate text-text-on-inverse-muted">{done ? "8개 열 · 1,204행" : `${sp.upload.reading} · 8개 열`}</span>
            {done ? (
              <Icon name="checkCircle" size={16} className="ml-auto text-violet-200" />
            ) : (
              <span aria-hidden className="ml-auto size-3.5 animate-spin rounded-full border-2 border-white/20 border-t-violet-200" />
            )}
          </div>
          <div className="min-h-0 flex-1 overflow-hidden rounded-sm bg-white/5">
            <table className="w-full table-fixed text-left text-caption">
              <thead>
                <tr className="bg-white/5">
                  {COLS.map((c, i) => (
                    <th key={c.name} className="px-3 py-2 font-medium text-text-on-inverse">
                      <span className="block truncate">{c.name}</span>
                      <span
                        className="mt-1 inline-flex h-5 items-center rounded-pill bg-bg-control-subtle-inverse px-1.5 text-text-on-inverse-muted"
                        style={{ opacity: seg(fill, 0.1 + i * 0.08, 0.25 + i * 0.08) }}
                      >
                        {c.type}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ROWS.map((r, i) => (
                  <tr key={r[0]} className="odd:bg-transparent even:bg-white/5">
                    {r.map((c, k) => (
                      <td key={k} className="h-8 px-3 tabular-nums">
                        {i < filledRows ? (
                          <span className={k === 0 ? "text-text-on-inverse-muted" : "text-text-on-inverse"}>{c}</span>
                        ) : (
                          <span aria-hidden className="skeleton-line block h-1.5 w-3/4 rounded-pill" />
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div
          className={`absolute inset-x-2 bottom-2 flex h-(--control-lg) items-center gap-2 rounded-md px-2 ring-1 transition-[background-color,box-shadow] duration-200 ${
            over ? "bg-white/12 ring-violet-300" : "bg-white/6 ring-transparent"
          }`}
        >
          <span className="flex size-(--control-sm) shrink-0 items-center justify-center rounded-sm bg-bg-control-subtle-inverse">
            <Icon name="plus" size={16} />
          </span>
          <span className="min-w-0 flex-1 truncate text-body-sm text-text-on-inverse-muted">
            {over ? sp.drop.over : grow > 0.5 ? sp.pick.title.join(" ") : sp.drop.title}
          </span>
          <span className="flex size-(--control-sm) shrink-0 items-center justify-center rounded-pill bg-bg-brand text-text-on-brand">
            <Icon name="upload" size={16} />
          </span>
        </div>
      </div>
      {/* 끌고 오는 파일 + 커서 */}
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-6 left-1/2"
        style={{
          opacity: enter * (1 - drop),
          transform: `translate(${lerp(120, -24, drag)}px, ${lerp(150, 0, drag)}px) scale(${1 - drop * 0.4})`,
        }}
      >
        <div className="flex flex-col items-center gap-1">
          <span className="flex h-11 w-9 items-center justify-center rounded-xs bg-bg-primary text-icon-strong shadow-[var(--shadow-chip)]">
            <Icon name="file" size={20} />
          </span>
          <span className="rounded-xs bg-bg-brand px-1.5 py-0.5 text-caption text-text-on-brand">survey_2026.csv</span>
        </div>
      </div>
      <span
        aria-hidden
        className="pointer-events-none absolute bottom-4 left-1/2 text-text-primary"
        style={{
          opacity: enter * (1 - leave),
          transform: `translate(${lerp(132, -10, drag) + leave * 90}px, ${lerp(162, 12, drag) + leave * 50}px)`,
        }}
      >
        <Icon name="cursor" size={24} />
      </span>
    </div>
  );
}

/* 2. 차트 고르기 */
// 12/03: 차트 아이콘을 편집 툴과 같은 ChartGlyph로(그룹 막대 · 누적 면적 · 도넛이 막대 · 선 · 원형 아이콘을 빌려 쓰던 것)
const TYPES: { k: ChartType; label: string; live: boolean }[] = [
  { k: "bar", label: "막대", live: true },
  { k: "line", label: "선", live: true },
  { k: "pie", label: "원형", live: true },
  { k: "groupBar", label: "그룹 막대", live: true },
  { k: "stackArea", label: "누적 면적", live: true },
  { k: "donut", label: "도넛", live: true },
];
export function PickUI({ t }: { t: number }) {
  const picked = t > 0.3;
  const chartT = seg(t, 0.4, 0.85);
  return (
    <div className="flex w-full flex-col gap-3">
      <div className="grid grid-cols-3 gap-2">
        {TYPES.map((c) => {
          const active = picked && c.k === "bar";
          return (
            <div
              key={c.k}
              className={`flex items-center gap-2 rounded-sm px-2.5 py-2 text-caption transition-colors duration-300 ${
                active ? "bg-bg-brand-subtle text-(--color-text-on-brand-subtle)" : c.live ? "bg-bg-tertiary text-text-primary" : "bg-bg-secondary text-text-tertiary"
              }`}
            >
              {c.live ? <ChartGlyph type={c.k} size={16} className={active ? "text-icon-brand" : "text-icon-secondary"} /> : <Icon name="lock" size={16} className="text-text-tertiary" />}
              <span className="truncate">{c.label}</span>
              {!c.live && <span className="sr-only">{sp.pick.soon}</span>}
            </div>
          );
        })}
      </div>
      <div className="relative rounded-md bg-bg-secondary p-4">
        <p className="text-caption text-text-secondary">막대 차트 미리보기</p>
        <p className="mt-0.5 text-label-md text-text-primary">월별 방문자</p>
        <MiniChart kind="bar" t={chartT} showValues className="mt-1 w-full" />
      </div>
      {/* 커서 */}
      <span
        aria-hidden
        className="pointer-events-none absolute text-text-primary transition-none"
        style={{
          left: `${18 + (1 - seg(t, 0.05, 0.28)) * 40}%`,
          top: `${16 + (1 - seg(t, 0.05, 0.28)) * 30}%`,
          opacity: t < 0.45 ? 1 : 1 - seg(t, 0.45, 0.55),
        }}
      >
        <Icon name="cursor" size={20} />
      </span>
    </div>
  );
}

/* 3. 다듬기 */
const SWATCHES = ["var(--color-chart-1)", "var(--color-chart-2)", "var(--color-chart-4)", "var(--color-chart-6)", "var(--color-chart-7)"];
export function EditUI({ t }: { t: number }) {
  const title = "월별 방문자 수";
  const typed = Math.round(seg(t, 0.05, 0.3) * title.length);
  const sw = t < 0.45 ? 0 : t < 0.62 ? 1 : 0;
  const legend = t > 0.7;
  const axis = t > 0.8;
  return (
    <div className="flex w-full flex-col gap-3">
      <div className="rounded-md bg-bg-secondary p-4">
        <p className="min-h-(--logo-h) text-label-md text-text-primary">
          {title.slice(0, typed)}
          {typed < title.length && <span className="ml-px inline-block h-4 w-px translate-y-0.5 animate-pulse bg-violet-500" />}
        </p>
        <MiniChart kind="bar" color={SWATCHES[sw]} showAxis={axis} className="mt-1 w-full" />
        <div className="flex items-center gap-1.5 text-caption text-text-secondary" style={{ opacity: legend ? 1 : 0, transition: "opacity .3s" }}>
          <span className="size-2.5 rounded-2xs" style={{ background: SWATCHES[sw] }} />
          방문자(명)
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2 text-caption">
        <div className="rounded-md bg-bg-secondary p-3">
          <p className="text-text-secondary">{ed.groups.color}</p>
          <div className="mt-1.5 flex gap-1.5">
            {SWATCHES.map((c, i) => (
              <span key={i} className={`size-5 rounded-xs ${i === sw ? "ring-2 ring-violet-500 ring-offset-1" : ""}`} style={{ background: c }} />
            ))}
          </div>
        </div>
        <div className="rounded-md bg-bg-secondary p-3">
          <p className="text-text-secondary">{ed.settings}</p>
          <div className="mt-1.5 flex flex-col gap-1">
            {[
              [ed.legend, legend],
              [ed.ticks, axis],
            ].map(([l, on]) => (
              <span key={l as string} className="flex items-center justify-between text-text-primary">
                {l}
                <span className={`flex h-4 w-7 items-center rounded-pill p-0.5 transition-colors ${on ? "bg-bg-brand" : "bg-grey-200"}`}>
                  <span className={`size-3 rounded-full bg-(--color-control-knob) transition-transform ${on ? "translate-x-3" : ""}`} />
                </span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* 4. 내보내기 */
export function ExportUI({ t }: { t: number }) {
  const fmt = t < 0.28 ? "PNG" : "TIFF";
  const prog = seg(t, 0.45, 0.8);
  const saved = t > 0.84;
  return (
    <div className="flex w-full flex-col gap-3">
      <div className="rounded-md bg-bg-secondary p-4">
        <p className="text-label-md text-text-primary">{ed.export.title}</p>
        <p className="mt-3 text-caption text-text-secondary">{ed.export.format}</p>
        <div className="mt-1.5 grid grid-cols-3 gap-1 rounded-sm bg-bg-tertiary p-1">
          {["JPG", "PNG", "TIFF"].map((f) => (
            <span key={f} className={`flex h-8 items-center justify-center rounded-xs-plus text-caption transition-colors ${f === fmt ? "bg-bg-primary text-text-primary shadow-[var(--shadow-chip)]" : "text-text-secondary"}`}>
              {f}
            </span>
          ))}
        </div>
        <p className="mt-3 text-caption text-text-secondary">{ed.export.fileName}</p>
        <p className="mt-1.5 rounded-sm bg-bg-primary px-3 py-2 text-body-sm text-text-primary">월별_방문자.{fmt.toLowerCase()}</p>
        <div className="relative mt-4 flex h-10 items-center justify-center overflow-hidden rounded-sm bg-bg-brand text-body-sm font-medium text-text-on-brand">
          <span className="absolute inset-y-0 left-0 bg-violet-700" style={{ width: `${prog * 100}%` }} />
          <span className="relative flex items-center gap-1.5">
            <Icon name="download" size={16} />
            {prog >= 1 ? ed.export.done : prog > 0 ? `다운로드 중 · ${Math.round(prog * 100)}%` : ed.export.submit}
          </span>
        </div>
      </div>
      <div
        className="flex items-center gap-2 rounded-md bg-bg-secondary px-3 py-2.5 text-body-sm"
        style={{ opacity: saved ? 1 : 0, transform: `translateY(${saved ? 0 : 8}px)`, transition: "all .35s var(--ease-out-soft)" }}
      >
        <Icon name="folder" size={16} className="text-violet-500" />
        <span className="text-text-primary">{ed.crumb} › survey_2026</span>
        <span className="ml-auto text-caption text-status-success">{ed.saved}</span>
      </div>
    </div>
  );
}

/* 2'. 읽은 표 확인 — 열 종류를 읽고, 잘못 읽은 열(이용 시간)을 눌러 숫자로 바로잡아요 */
export function ReviewUI({ t }: { t: number }) {
  const rows = Math.floor(seg(t, 0, 0.3) * (ROWS.length + 0.999));
  const chips = seg(t, 0.3, 0.45);
  const fixed = t > 0.72;
  const aim = easeIO(seg(t, 0.48, 0.7));
  const flash = fixed ? 1 - seg(t, 0.72, 0.9) : 0;
  return (
    <div className="relative flex w-full flex-col gap-3">
      <div className="overflow-hidden rounded-md bg-bg-secondary">
        <table className="w-full table-fixed text-left text-caption">
          <thead>
            <tr>
              {COLS.map((c, i) => {
                const wrong = i === 3 && !fixed;
                return (
                  <th key={c.name} className="px-3 pb-2 pt-3 font-medium text-text-primary" style={i === 3 ? { background: `color-mix(in oklab, var(--color-violet-100) ${Math.round(flash * 80)}%, transparent)` } : undefined}>
                    <span className="block truncate">{c.name}</span>
                    <span
                      className={`mt-1 inline-flex h-5 items-center rounded-pill px-1.5 transition-colors duration-200 ${
                        wrong ? "bg-bg-warning-subtle text-text-warning" : i === 0 ? "bg-bg-tertiary text-text-secondary" : "bg-bg-brand-subtle text-(--color-text-on-brand-subtle)"
                      }`}
                      style={{ opacity: seg(chips, i * 0.15, i * 0.15 + 0.4) }}
                    >
                      {wrong ? "확인 필요" : c.type}
                    </span>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {ROWS.map((r, i) => (
              <tr key={r[0]} className="even:bg-bg-tertiary/60" style={{ opacity: i < rows ? 1 : 0, transition: "opacity .25s" }}>
                {r.map((c, k) => (
                  <td key={k} className={`h-8 px-3 tabular-nums ${k === 0 ? "text-text-secondary" : "text-text-primary"}`}>
                    {c}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="flex items-center gap-1.5 text-caption text-status-success" style={{ opacity: seg(t, 0.86, 0.95) }}>
        <Icon name="checkCircle" size={16} />4개 열 확인 완료
      </p>
      <span
        aria-hidden
        className="pointer-events-none absolute text-text-primary"
        style={{
          left: `${lerp(40, 80, aim)}%`,
          top: `${lerp(70, 12, aim)}%`,
          opacity: t > 0.46 && t < 0.92 ? 1 : 0,
          transform: t > 0.7 && t < 0.74 ? "scale(0.88)" : "none",
          transition: "opacity .2s, transform .12s",
        }}
      >
        <Icon name="cursor" size={20} />
      </span>
    </div>
  );
}

/* 4'. 다듬고 내려받기 — 앞 55%는 다듬기, 뒤는 내려받기 */
export function FinishUI({ t }: { t: number }) {
  const k = seg(t, 0.5, 0.6);
  return (
    <div className="relative w-full">
      <div style={{ opacity: 1 - k }}>
        <EditUI t={seg(t, 0, 0.55)} />
      </div>
      <div className="absolute inset-0 flex items-center" style={{ opacity: k }}>
        <ExportUI t={seg(t, 0.58, 1)} />
      </div>
    </div>
  );
}
