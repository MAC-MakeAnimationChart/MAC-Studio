import { useSyncExternalStore } from 'react'
import { api, ApiError, isMock } from './api-client'
import { newId, readSaved, today, writeSaved, type FolderSync, type SavedDataset } from './saved'
import type { ChartSpec } from './chart-spec'
import { rememberUploadKey, syncFolder } from './saved-sync'

// QA S-03: the backend is the source of the member's saved work; this browser's copy (lib/saved.ts) is a cache.
// On entering the my page: (1) folders that only exist here are uploaded once, (2) the server's list is pulled in.
// A folder is "the server's" once it has `sync.datasetId`. Reads: GET /me/datasets, /datasets/{id}, /datasets/{id}/charts, /charts/{id}.

type Summary = { datasetCount: number; chartCount: number; storageUsedBytes: number; storageLimitBytes: number }
export type PullState = { state: 'idle' | 'loading' | 'error'; message: string; summary: Summary | null }

type ListItem = { datasetId: string; name: string; revision: string; updatedAt: string }
type PageInfo = { hasNext: boolean }

let current: PullState = { state: 'idle', message: '', summary: null }
const listeners = new Set<() => void>()
const set = (next: Partial<PullState>) => {
  current = { ...current, ...next }
  listeners.forEach((l) => l())
}
const subscribe = (cb: () => void) => {
  listeners.add(cb)
  return () => void listeners.delete(cb)
}
const SERVER: PullState = { state: 'idle', message: '', summary: null }

/** progress of the last refresh (and the server's own storage numbers, once known) */
export function usePullState(): PullState {
  return useSyncExternalStore(subscribe, () => current, () => SERVER)
}

/** forgets the last numbers (sign-out) */
export function resetPullState() {
  set({ state: 'idle', message: '', summary: null })
}

const dateOf = (iso: string) => {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return today()
  return `${String(d.getMonth() + 1).padStart(2, '0')}월 ${String(d.getDate()).padStart(2, '0')}일`
}

async function pages<T>(path: string, pick: (r: unknown) => { items: T[]; page: PageInfo }): Promise<T[]> {
  const all: T[] = []
  for (let n = 0; n < 200; n++) {
    const { items, page } = pick(await api<unknown>(`${path}${path.includes('?') ? '&' : '?'}page=${n}&size=50`))
    all.push(...items)
    if (!page?.hasNext) break
  }
  return all
}

// (1) folders that exist only in this browser go up once; a retry reuses the same key so nothing is created twice
const skipped = new Set<string>()
async function pushLocal(user: string) {
  for (const f of readSaved(user)) {
    if (f.sync || f.charts.length === 0 || skipped.has(f.id)) continue
    const uploadKey = f.uploadKey ?? crypto.randomUUID()
    if (!f.uploadKey) writeSaved(user, readSaved(user).map((x) => (x.id === f.id ? { ...x, uploadKey } : x)))
    rememberUploadKey(f.id, uploadKey)
    const getCurrent = () => readSaved(user).find((x) => x.id === f.id)?.sync
    for (const chart of f.charts) {
      const res = await syncFolder(f.id, f.dataset, chart, getCurrent, { dataset: !getCurrent(), chart: true })
      if (!res.ok) {
        skipped.add(f.id) // do not retry on every visit (a name that already exists on the server answers 409)
        break
      }
      writeSaved(user, readSaved(user).map((x) => (x.id === f.id ? { ...x, sync: res.sync } : x)))
    }
  }
}

// (2) the server's list becomes the local list
async function pullServer(user: string): Promise<{ failed: boolean; summary: Summary | null }> {
  let summary: Summary | null = null
  const items = await pages<ListItem>('/me/datasets', (r) => {
    const b = r as { summary?: Summary; datasets: ListItem[]; page: PageInfo }
    summary = b.summary ?? summary
    return { items: b.datasets ?? [], page: b.page }
  })
  const local = readSaved(user)
  const byServerId = new Map(local.filter((f) => f.sync).map((f) => [f.sync!.datasetId, f]))
  let failed = false
  const fromServer: SavedDataset[] = []
  for (const d of items) {
    const have = byServerId.get(d.datasetId)
    if (have && have.sync!.datasetRevision === d.revision) {
      fromServer.push(have)
      continue
    }
    try {
      const ds = await api<{ datasetId: string; name: string; revision: string; updatedAt: string; data: { headers: string[]; rows: string[][] } }>(`/datasets/${d.datasetId}`)
      const list = await pages<{ chartId: string }>(`/datasets/${d.datasetId}/charts`, (r) => {
        const b = r as { charts: { chartId: string }[]; page: PageInfo }
        return { items: b.charts ?? [], page: b.page }
      })
      const charts: ChartSpec[] = []
      const map: FolderSync['charts'] = {}
      for (const c of list) {
        const full = await api<{ chartId: string; revision: string; figure: ChartSpec }>(`/charts/${c.chartId}`)
        let id = full.figure?.id ? String(full.figure.id) : String(full.chartId)
        while (map[id]) id = `${id}-${newId()}`
        charts.push({ ...full.figure, id })
        map[id] = { id: String(full.chartId), revision: String(full.revision) }
      }
      fromServer.push({
        id: have?.id ?? newId(),
        name: ds.name,
        date: dateOf(ds.updatedAt),
        dataset: { name: ds.name, headers: ds.data.headers, rows: ds.data.rows },
        charts,
        sync: { datasetId: d.datasetId, datasetRevision: String(ds.revision), charts: map },
        uploadKey: have?.uploadKey,
      })
    } catch {
      failed = true
      if (have) fromServer.push(have) // keep what is already here
    }
  }
  // folders not uploaded yet stay on top; folders the server no longer has are dropped (only when the whole list was read)
  const keepLocalOnly = local.filter((f) => !f.sync)
  const next = [...keepLocalOnly, ...fromServer]
  if (failed) {
    // a failed folder must not disappear: keep the old synced copies that were not refreshed
    const have = new Set(next.map((f) => f.id))
    for (const f of local) if (f.sync && !have.has(f.id)) next.push(f)
  }
  if (JSON.stringify(next) !== JSON.stringify(local) && !writeSaved(user, next)) {
    // the server allows more than this browser can hold: keep the newest folders that fit and say so
    let fit = next.length
    while (fit > 0 && !writeSaved(user, next.slice(0, fit))) fit = Math.floor(fit / 2)
    if (fit < next.length) throw new ApiError('STORAGE_FULL', '', 0, { kept: fit, total: next.length })
  }
  return { failed, summary }
}

let running: Promise<void> | null = null

/** refreshes this browser's copy from the server (no-op in mock mode). Several callers share one run. */
export function refreshFromServer(user: string): Promise<void> {
  if (isMock) return Promise.resolve()
  if (running) return running
  set({ state: 'loading', message: '' })
  running = (async () => {
    try {
      await pushLocal(user)
      const { failed, summary } = await pullServer(user)
      if (failed) set({ state: 'error', message: '일부 데이터셋을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.', summary })
      else set({ state: 'idle', message: '', summary })
    } catch (e) {
      if (e instanceof ApiError && e.code === 'STORAGE_FULL') {
        const d = e.data as { kept: number; total: number }
        set({ state: 'error', message: `저장한 데이터가 많아서 이 브라우저에는 ${d.total}개 중 ${d.kept}개만 담았어요. 나머지는 서버에 안전하게 있어요.` })
      }
      else set({ state: 'error', message: '저장한 목록을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.' })
    } finally {
      running = null
    }
  })()
  return running
}
