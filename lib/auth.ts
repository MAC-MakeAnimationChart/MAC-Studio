import { isMock } from './api-client'
import { logoutApi, restoreSession, userKey } from './auth-api'
import { useStoredString, writeStored } from './external-store'
import { clearLocalCopy } from './saved'
import { resetPullState } from './saved-pull'
import { markSeen } from './storage-cleanup'
import { USER_KEY } from './storage-keys'

// Only a "logged in as" label is kept in this browser (the email, or the id when there is none).
// The real session is the backend's refresh cookie plus an access token held in memory
// (lib/api-client.ts); in mock mode (NEXT_PUBLIC_IS_MOCK) this label is the whole session and
// passwords are never stored or checked.
export function useUser(): string | null {
  return useStoredString(USER_KEY) || null
}

export function login(email: string) {
  markSeen(email) // starts the retention clock (lib/storage-cleanup.ts)
  writeStored(USER_KEY, email)
}

export function logout() {
  let who: string | null = null
  try {
    who = localStorage.getItem(USER_KEY)
  } catch {
    // unreadable: nothing to clear
  }
  writeStored(USER_KEY, null)
  void logoutApi()
  // QA S-11: the server holds the work, so this browser's copy goes with the sign-out (the mock has no server, so it stays)
  if (!isMock) {
    clearLocalCopy(who)
    resetPullState()
  }
}

// On app start: ask the backend whether the refresh cookie still gives a session, and make the label
// match. An unreachable server changes nothing (an outage must not log people out).
export async function restoreLogin() {
  // QA L-04: 로그인 기록이 없는 브라우저는 refresh를 부르지 않아요(비회원 방문마다 401이 남던 것)
  try {
    if (!localStorage.getItem(USER_KEY)) return
  } catch {
    /* 저장소를 못 읽으면 예전처럼 확인해요 */
  }
  const r = await restoreSession()
  if (r.kind === 'user') login(userKey(r.user))
  else if (r.kind === 'none') writeStored(USER_KEY, null)
}
