import { Icon } from "@/components/ui/Icon";
import { Chip } from "@/components/ui/Primitives";
import { dashboard } from "@/content/home";
import { myPage } from "@/content/pages";

/** 레퍼런스 'Inbox' 표 자리 → MAC 데이터셋 목록 */
export function DashboardMock() {
  return (
    <div className="overflow-hidden rounded-md border border-border-default bg-bg-primary shadow-[var(--shadow-float)]">
      <div className="flex items-center justify-between border-b border-border-default px-4 py-3">
        <p className="text-label-md text-text-primary">{dashboard.title}</p>
        <span className="inline-flex h-8 items-center gap-1 rounded-sm bg-bg-brand px-3 text-caption text-text-on-brand">
          {myPage.newChart}
        </span>
      </div>
      <div className="flex items-center gap-1 border-b border-border-default px-3 py-2">
        {dashboard.tabs.map((t, i) => (
          <span
            key={t.label}
            className={`inline-flex h-7 items-center gap-1.5 rounded-sm px-2.5 text-caption ${i === 0 ? "bg-bg-tertiary text-text-primary" : "text-text-secondary"}`}
          >
            {t.label}
            <span className="text-text-secondary">{t.count}</span>
          </span>
        ))}
      </div>
      <div className="overflow-x-auto">
      <table className="w-full min-w-(--table-min-w) text-left text-body-sm">
        <thead>
          <tr className="text-caption text-text-secondary">
            {dashboard.columns.map((c) => (
              <th key={c} className="px-4 py-2 font-medium">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {dashboard.rows.map((r, i) => (
            <tr key={r.file} className="border-t border-border-default">
              <td className="px-4 py-2.5">
                <span className="flex items-center gap-2 whitespace-nowrap text-text-primary">
                  <Icon name="table" size={16} className={i === 0 ? "text-violet-500" : "text-grey-400"} />
                  {r.file}
                </span>
              </td>
              <td className="px-4 py-2.5 tabular-nums text-text-secondary">{r.size}</td>
              <td className="px-4 py-2.5 text-text-secondary">{i === 0 ? <span className="text-violet-500">{r.charts}</span> : r.charts}</td>
              <td className="px-4 py-2.5">
                {r.status === "done" && <Chip tone="success">{dashboard.status.done}</Chip>}
                {r.status === "check" && <Chip tone="warning">{dashboard.status.check}</Chip>}
                {r.status === "reading" && <Chip tone="brand">{dashboard.status.reading}</Chip>}
              </td>
              <td className="px-4 py-2.5 text-text-secondary">{r.when}</td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </div>
  );
}

/** 표가 접혀 남는 한 줄 — 기능 섹션 1단계 카드의 첫 모습과 같아요 */
export function ReadingRow() {
  return (
    <div className="flex items-center gap-2 rounded-sm border border-border-default bg-bg-primary px-3 py-2.5 text-body-sm shadow-[var(--shadow-chip)]">
      <Icon name="table" size={16} className="text-violet-500" />
      <span className="text-text-primary">survey_2026.csv</span>
      <span className="text-text-secondary">{dashboard.loading} · 8개 열</span>
      <span aria-hidden className="ml-auto size-3.5 animate-spin rounded-full border-2 border-violet-100 border-t-violet-500" />
    </div>
  );
}
