import { useSyncExternalStore } from 'react'
import { ApiError, api, isMock } from './api-client'
import { MEMBER_UPLOAD_MB } from './limits'
import { FIGURE_SCHEMA_VERSION, type ChartSpec } from './chart-spec'
import type { Dataset } from './csv'
import { toast } from 'sonner'
import { readSaved, writeSaved, type FolderSync } from './saved'

// Sends saved work to the backend (MAC-BE: POST /datasets, PATCH /datasets/{id}, PATCH /charts/{id}).
// This mirrors each save to the backend; reading the list back is lib/saved-pull.ts (QA S-03: the server is the original,
// this browser's copy is a cache). Every call is skipped in mock mode. See docs/BE_INTEGRATION.md §7.
//
// Contract notes:
//  - create and chart updates are multipart: a JSON `command` part (and an optional `thumbnail` part)
//  - create needs an Idempotency-Key; updates carry `expectedRevision` (a string) and return the next one
//  - a later chart of the same folder goes to POST /datasets/{id}/charts (JSON); chart updates are JSON too

export type SyncOutcome =
  | { ok: true; sync: FolderSync }
  | { ok: false; reason: 'invalid' | 'conflict' | 'too-large' | 'failed'; message: string }

type Changed = { dataset: boolean; chart: boolean }

// What the save popover shows about the server copy of the last save (QA S-02: never say "saved" when only this browser has it)
export type ServerSave = { state: 'idle' | 'saving' | 'saved' | 'local'; message: string }
let serverSave: ServerSave = { state: 'idle', message: '' }
const saveListeners = new Set<() => void>()
const setServerSave = (next: ServerSave) => {
  serverSave = next
  saveListeners.forEach((l) => l())
}
const IDLE: ServerSave = { state: 'idle', message: '' }
export function useServerSave(): ServerSave {
  return useSyncExternalStore(
    (cb) => {
      saveListeners.add(cb)
      return () => void saveListeners.delete(cb)
    },
    () => serverSave,
    () => IDLE,
  )
}

// Same retry of the same save reuses its key, so a lost response cannot create the folder twice.
const idempotencyKeys = new Map<string, string>()

// A folder that was made here and not uploaded yet keeps its key across visits (lib/saved-pull.ts)
export const rememberUploadKey = (folderId: string, key: string) => void idempotencyKeys.set(folderId, key)

// One request at a time: each update needs the revision the previous one returned.
let queue: Promise<unknown> = Promise.resolve()

export function syncFolder(
  folderId: string,
  dataset: Dataset,
  chart: ChartSpec,
  // read when the turn comes, not when asked: an earlier queued save may have changed the revisions
  getCurrent: () => FolderSync | undefined,
  changed: Changed,
): Promise<SyncOutcome> {
  const run = queue.then(() => doSync(folderId, dataset, chart, getCurrent(), changed))
  queue = run.catch(() => {})
  return run
}

// Fire-and-forget after a local save: sends the change, then records the new ids/revisions on the
// local folder. A failure never undoes the local save; it only tells the user (once per kind).
export function mirrorToServer(
  user: string,
  folderId: string,
  dataset: Dataset,
  chart: ChartSpec,
  datasetChanged: boolean,
  chartChanged: boolean,
  auto: boolean,
) {
  const getCurrent = () => readSaved(user).find((f) => f.id === folderId)?.sync
  setServerSave({ state: 'saving', message: '' })
  void syncFolder(folderId, dataset, chart, getCurrent, { dataset: datasetChanged, chart: chartChanged }).then((res) => {
    if (res.ok) {
      writeSaved(
        user,
        readSaved(user).map((f) => (f.id === folderId ? { ...f, sync: res.sync } : f)),
      )
      toast.dismiss('sync-error')
      setServerSave({ state: 'saved', message: '' })
      return
    }
    setServerSave({ state: 'local', message: res.message })
    toast.warning(res.message, { id: 'sync-error', duration: 8000 })
  })
}

const jsonPart =(value: unknown) => new Blob([JSON.stringify(value)], { type: 'application/json' })

// The backend refuses tables it cannot store, so say so before sending.
export function datasetProblem(ds: Dataset): string | null {
  if (ds.name !== ds.name.trim() || ds.name.length === 0 || ds.name.length > 120) return '데이터셋 이름은 앞뒤 공백 없이 120자 이하여야 해요.'
  const names = new Set<string>()
  for (const h of ds.headers) {
    if (!h.trim() || names.has(h)) return '서버에 저장하려면 열 이름이 비어 있거나 겹치면 안 돼요.'
    names.add(h)
  }
  // The backend counts the table as JSON against the member's upload limit (QA S-02 / PM-3): say so before sending
  const bytes = new TextEncoder().encode(JSON.stringify({ headers: ds.headers, rows: ds.rows })).length
  if (bytes > MEMBER_UPLOAD_MB * 1024 * 1024) return `표가 커서(${MEMBER_UPLOAD_MB}MB 초과) 서버에 저장하지 못했어요. 이 브라우저에만 저장돼 있어요.`
  return null
}

async function doSync(folderId: string, dataset: Dataset, chart: ChartSpec, current: FolderSync | undefined, changed: Changed): Promise<SyncOutcome> {
  if (isMock) return { ok: false, reason: 'failed', message: 'mock' }
  const problem = datasetProblem(dataset)
  if (problem) return { ok: false, reason: 'invalid', message: problem }
  const data = { headers: dataset.headers, rows: dataset.rows }
  const title = (chart.title ?? '').trim()
  try {
    if (!current) {
      const key = idempotencyKeys.get(folderId) ?? crypto.randomUUID()
      idempotencyKeys.set(folderId, key)
      const form = new FormData()
      form.append(
        'command',
        jsonPart({
          name: dataset.name,
          dataSchemaVersion: 1,
          data,
          firstChart: { title, chartType: chart.type, figureSchemaVersion: FIGURE_SCHEMA_VERSION, figure: chart },
        }),
      )
      const r = await api<{ datasetId: string; datasetRevision: string; chartId: string; chartRevision: string }>('/datasets', {
        body: form,
        headers: { 'Idempotency-Key': key },
      })
      idempotencyKeys.delete(folderId)
      return { ok: true, sync: { datasetId: r.datasetId, datasetRevision: r.datasetRevision, charts: { [chart.id]: { id: r.chartId, revision: r.chartRevision } } } }
    }

    const next: FolderSync = { ...current, charts: { ...current.charts } }
    const serverChart = current.charts[chart.id]
    if (changed.dataset) {
      const r = await api<{ datasetRevision: string }>(`/datasets/${current.datasetId}`, {
        method: 'PATCH',
        body: { expectedRevision: current.datasetRevision, name: dataset.name, dataSchemaVersion: 1, data },
      })
      next.datasetRevision = r.datasetRevision
    }
    if (changed.chart && serverChart) {
      const r = await api<{ chartRevision: string; datasetRevision: string }>(`/charts/${serverChart.id}`, {
        method: 'PATCH',
        body: { expectedRevision: serverChart.revision, title, chartType: chart.type, figureSchemaVersion: FIGURE_SCHEMA_VERSION, figure: chart },
      })
      next.charts[chart.id] = { id: serverChart.id, revision: r.chartRevision }
      // a chart update also reports the dataset's revision
      if (r.datasetRevision) next.datasetRevision = r.datasetRevision
    } else if (changed.chart) {
      // QA S-04: a chart the server does not know yet is added to the folder's dataset
      const r = await api<{ chartId: string; chartRevision: string; datasetRevision: string }>(`/datasets/${current.datasetId}/charts`, {
        body: { expectedDatasetRevision: next.datasetRevision, title, chartType: chart.type, figureSchemaVersion: FIGURE_SCHEMA_VERSION, figure: chart },
      })
      next.charts[chart.id] = { id: r.chartId, revision: r.chartRevision }
      if (r.datasetRevision) next.datasetRevision = r.datasetRevision
    }
    return { ok: true, sync: next }
  } catch (e) {
    if (e instanceof ApiError && e.status === 409) return { ok: false, reason: 'conflict', message: '다른 곳에서 먼저 저장한 내용이 있어요. 이번 변경 내용은 이 브라우저에 저장했어요.' }
    // QA S-02: say why instead of the generic message (a proxy limit shows up as 413)
    if (e instanceof ApiError && e.status === 413) return { ok: false, reason: 'too-large', message: '파일이 커서 서버에 저장하지 못했어요. 이 브라우저에만 저장돼 있어요.' }
    return { ok: false, reason: 'failed', message: e instanceof Error ? e.message : '서버에 저장하지 못했어요. 잠시 후 다시 시도해 주세요.' }
  }
}

// QA S-05: deletes on the server. Resolves true when the server no longer has it (204, or 404 = already gone).
export async function deleteOnServer(kind: 'chart' | 'dataset', id: string): Promise<boolean> {
  if (isMock) return true
  try {
    await api<unknown>(kind === 'chart' ? `/charts/${id}` : `/datasets/${id}`, { method: 'DELETE' })
    return true
  } catch (e) {
    return e instanceof ApiError && e.status === 404
  }
}
