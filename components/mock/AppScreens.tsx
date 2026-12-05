import { Logo } from "@/components/brand/logo";
import { Icon } from "@/components/ui/Icon";
import { DataChart, DEFAULT_OPTS } from "@/components/page/DataChart";
import { MiniChart } from "./MiniChart";
import { limits } from "@/content/common";
import { header } from "@/content/home";
import { myPage, startPage } from "@/content/pages";
import { typeName } from "@/lib/chartCatalog";

/**
 * AppScreens — 스튜디오 · 홈 '전체 기능' 구간의 큰 화면 목업.
 * 메모 212: 실제 편집 툴(EditorTool) · 마이페이지(MyPage) · 시작하기와 같은 토스 문법으로 다시 그렸어요 —
 * 토스 회색 작업 판(--color-canvas) 위 흰 둥근 판(테두리·그림자 없음), 회색 면 설정 칸, 보라 그라데이션 버튼, 새 차트 디자인(MiniChart).
 * 다크(화면 모드)는 같은 구성을 밤색 판(night-950 · night-900)으로.
 * 12/02: 글자는 실제 화면과 같은 상수(content/pages · common)에서 가져와요 — 실제 화면 문구를 바꾸면 목업도 같이 바뀌어요.
 */
const ed = startPage.editor;
type Th = { dark: boolean };
const pal = ({ dark }: Th) => ({
  canvas: dark ? "bg-night-950" : "bg-(--color-canvas)",
  panel: dark ? "bg-night-900" : "bg-bg-primary",
  field: dark ? "bg-night-800 text-text-on-inverse" : "bg-(--color-canvas) text-text-primary",
  text: dark ? "text-text-on-inverse" : "text-text-primary",
  muted: dark ? "text-text-on-inverse-muted" : "text-text-secondary",
});

function TopBar({ dark = false, children }: { dark?: boolean; children?: React.ReactNode }) {
  const p = pal({ dark });
  return (
    <div className={`flex h-12 shrink-0 items-center gap-3 px-4 text-caption ${p.panel} ${p.text}`}>
      <Logo color={dark ? "dark" : "color"} className="h-4 w-auto" />
      <span aria-hidden className={`h-3.5 w-px ${dark ? "bg-night-800" : "bg-(--color-canvas-strong)"}`} />
      {children}
    </div>
  );
}

function OptionRow({ k, v, dark = false }: { k: string; v: string; dark?: boolean }) {
  const p = pal({ dark });
  return (
    <div>
      <p className={p.muted}>{k}</p>
      <p className={`mt-1 flex items-center justify-between rounded-sm px-2.5 py-1.5 ${p.field}`}>
        {v}
        <Icon name="chevronDown" size={16} className={dark ? "text-text-on-inverse-muted" : "text-icon-secondary"} />
      </p>
    </div>
  );
}

/** 편집 화면 (라이트 / 다크) — EditorTool과 같은 구성 */
export function EditorScreen({ dark = false }: { dark?: boolean }) {
  const p = pal({ dark });
  return (
    <div className={`flex h-full flex-col ${p.canvas}`}>
      <TopBar dark={dark}>
        <span className="font-bold">월별_방문자.csv</span>
        <span className={`ml-auto flex items-center gap-1 rounded-sm p-0.5 ${dark ? "bg-night-800" : "bg-(--color-canvas)"}`}>
          {(["sun", "moon"] as const).map((m) => {
            const on = (m === "moon") === dark;
            return (
              <span key={m} className={`flex size-7 items-center justify-center rounded-xs-plus ${on ? (dark ? "bg-night-900 text-violet-200" : "bg-bg-primary text-text-primary") : dark ? "text-text-on-inverse-muted" : "text-grey-400"}`}>
                <Icon name={m} size={16} />
              </span>
            );
          })}
        </span>
        <span className="inline-flex items-center gap-1 rounded-sm bg-gradient-brand px-2.5 py-1.5 font-semibold text-text-on-brand">
          <Icon name="download" size={16} />
          {ed.download}
        </span>
      </TopBar>
      <div className="grid min-h-0 flex-1 grid-cols-[1fr_30%] gap-3 p-3">
        <div className="flex min-h-0 flex-col gap-3">
          <div className={`flex min-h-0 flex-1 flex-col rounded-lg px-6 pb-3 pt-5 ${p.panel}`}>
            <p className={`text-title-sm font-bold ${p.text}`}>월별 방문자</p>
            <MiniChart kind="bar" tone={dark ? "dark" : "light"} color={dark ? "var(--color-plum-300)" : "var(--color-chart-1)"} showValues className="mt-2 min-h-0 w-full flex-1" />
          </div>
          <div className="grid grid-cols-3 gap-3">
            {[
              [ed.stats.count, "6개"],
              [ed.stats.avg, "1,978"],
              [ed.stats.max, "2,890"],
            ].map(([k, v]) => (
              <div key={k} className={`rounded-lg px-4 py-3 ${p.panel}`}>
                <p className={`text-caption ${p.muted}`}>{k}</p>
                <p className={`mt-0.5 text-label-md font-bold tabular-nums ${p.text}`}>{v}</p>
              </div>
            ))}
          </div>
        </div>
        <aside className={`flex flex-col gap-3 rounded-lg p-4 text-caption ${p.panel}`}>
          <p className={`text-label-md font-bold ${p.text}`}>{ed.settings}</p>
          <OptionRow k={ed.label} v="월" dark={dark} />
          <OptionRow k={ed.value} v="방문자(명)" dark={dark} />
          <OptionRow k={ed.sort.label} v={ed.sort.options[0]} dark={dark} />
          <div>
            <p className={p.muted}>{ed.groups.color}</p>
            <div className="mt-1.5 flex gap-1.5">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <span key={n} className="flex size-5 items-center justify-center rounded-full text-text-on-brand" style={{ background: `var(--color-chart-${n})` }}>
                  {n === 1 && <Icon name="checkCircle" size={16} />}
                </span>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

/** 목업 저장 공간 예시 — 사용량과 막대 길이를 같은 값으로(2.4MB / 30MB = 8%) */
const MOCK_USED_MB = 2.4;

/** 데이터셋 폴더(마이페이지) — 실제 MyPage와 같은 구성 · 같은 예시 데이터(content/pages myPage.datasets) */
export function FoldersScreen() {
  const [set, ...rest] = myPage.datasets;
  return (
    <div className="flex h-full flex-col bg-bg-primary">
      <TopBar>
        <span className="font-bold">{myPage.title}</span>
      </TopBar>
      <div className="grid min-h-0 flex-1 grid-cols-[28%_1fr] gap-3 p-3">
        <aside className="flex flex-col gap-1 rounded-lg border border-border-default bg-bg-primary p-2 text-caption">
          <p className="flex items-center gap-1.5 rounded-sm bg-(--color-canvas) px-2.5 py-2 text-text-tertiary">
            <Icon name="search" size={16} />
            {myPage.search}
          </p>
          {[set, ...rest].map((f, i) => (
            <div key={f.id} className={`flex items-center gap-2 rounded-sm px-2.5 py-2 ${i === 0 ? "bg-violet-50" : ""}`}>
              <Icon name="folder" size={16} className={i === 0 ? "text-icon-brand" : "text-icon-secondary"} />
              <span className={`min-w-0 flex-1 truncate ${i === 0 ? "font-bold text-text-brand" : "font-semibold text-text-primary"}`}>{f.name}</span>
            </div>
          ))}
          <div className="mt-auto px-2 pb-1">
            <p className="flex justify-between text-text-secondary">
              <span>{myPage.stats.storage}</span>
              <span className="tabular-nums">
                {MOCK_USED_MB}MB / {limits.storageMb}MB
              </span>
            </p>
            <span className="mt-1.5 block h-1.5 overflow-hidden rounded-pill bg-(--color-canvas)">
              <span className="block h-full rounded-pill bg-bg-brand" style={{ width: `${(MOCK_USED_MB / limits.storageMb) * 100}%` }} />
            </span>
          </div>
        </aside>
        <div className="flex min-h-0 flex-col rounded-lg border border-border-default bg-bg-primary p-4">
          <div className="flex items-center gap-2">
            <p className="text-label-md font-bold text-text-primary">{set.name}</p>
            <span className="ml-auto inline-flex items-center rounded-sm bg-gradient-brand px-2.5 py-1.5 text-caption font-semibold text-text-on-brand">{myPage.newChart}</span>
            <span className="flex size-7 items-center justify-center rounded-sm bg-(--color-canvas) text-icon-secondary">
              <Icon name="trash" size={16} />
            </span>
          </div>
          <div className="mt-3 grid min-h-0 flex-1 grid-cols-2 gap-3">
            {set.charts.map((c) => (
              <div key={c.id} className="flex min-h-0 flex-col rounded-md border border-border-default bg-bg-primary p-2">
                <div className="flex min-h-0 flex-1 items-center overflow-hidden rounded-sm">
                  <DataChart
                    kind={c.kind}
                    labels={set.rows.map((r) => r[0])}
                    values={set.rows.map((r) => Number(r[c.value]))}
                    title={c.title}
                    valueName={set.head[c.value]}
                    bg="var(--color-bg-primary)"
                    opts={{ ...DEFAULT_OPTS, legend: c.kind === "pie", showTitle: false }}
                    crop
                    still
                  />
                </div>
                <div className="mt-1.5 flex items-center gap-1.5 px-1">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-caption font-bold text-text-primary">{c.title}</span>
                    <span className="block text-caption text-text-secondary">{typeName(c.kind)}</span>
                  </span>
                  <span className="rounded-xs bg-(--color-canvas) px-2 py-1 text-caption font-semibold text-text-primary">{myPage.edit}</span>
                  <span className="flex size-6 items-center justify-center rounded-xs bg-(--color-canvas) text-icon-secondary">
                    <Icon name="trash" size={16} />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/** 가입 없이 시작(시작하기 첫 화면) — 연보라 바탕 위 흰 카드 하나가 올리기 칸 */
export function GuestScreen() {
  return (
    <div className="start-sky flex h-full flex-col">
      <TopBar>
        <span className="font-bold">{header.cta.label}</span>
        <span className="ml-auto rounded-sm px-2.5 py-1.5 text-text-secondary">{header.login.label}</span>
      </TopBar>
      <div className="flex flex-1 flex-col items-center justify-center gap-6 p-10">
        <p className="text-title-md font-bold text-text-primary">{startPage.title.join(" ")}</p>
        <div className="flex w-full max-w-measure-md flex-col items-center gap-2 rounded-2xl bg-bg-primary/90 px-6 py-10 text-center">
          <Icon name="folder" size={24} className="size-9 text-icon-brand" />
          <p className="mt-1 text-label-md font-bold text-text-primary">{startPage.drop.title}</p>
          <p className="text-caption text-text-secondary">{startPage.drop.meta(limits.guestMb)}</p>
          <span className="mt-2 inline-flex h-8 items-center rounded-pill bg-bg-brand-subtle px-3.5 text-caption font-semibold text-text-brand">{startPage.drop.button}</span>
        </div>
        <span className="inline-flex h-11 items-center rounded-pill bg-grey-400 px-6 text-body-md font-semibold text-text-on-brand">{startPage.next}</span>
      </div>
    </div>
  );
}
