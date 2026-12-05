/**
 * Client for the Course Pay REST API (see server/).
 *
 * In development Vite forwards /api to the Express server (vite.config.ts).
 * For a deployed site where the API lives elsewhere, set VITE_API_URL,
 * e.g. VITE_API_URL=https://api.coursepay.ng
 */
import type { User } from '@/types'
import { readJSON, safeLocal, safeSession, writeJSON } from './storage'

const BASE = `${(import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '')}/api`

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    /** Form field the error belongs to, when the server names one */
    public field?: string,
  ) {
    super(message)
  }
}

/* ---------- Session (token + cached user) ---------- */

const SESSION_KEY = 'coursepay-session'
type Session = { token: string; user: User }

export function readSession(): Session | null {
  return readJSON<Session | null>(safeSession, SESSION_KEY, null) ?? readJSON<Session | null>(safeLocal, SESSION_KEY, null)
}

/** "Remember me" keeps the session across browser restarts; otherwise it ends with the tab */
export function saveSession(session: Session, remember: boolean) {
  clearSession()
  writeJSON(remember ? safeLocal : safeSession, SESSION_KEY, session)
}

/** Update the cached user in whichever storage holds the session */
export function updateSessionUser(user: User) {
  for (const store of [safeSession, safeLocal]) {
    const s = readJSON<Session | null>(store, SESSION_KEY, null)
    if (s) writeJSON(store, SESSION_KEY, { ...s, user })
  }
}

export function clearSession() {
  safeLocal.removeItem(SESSION_KEY)
  safeSession.removeItem(SESSION_KEY)
}

let onUnauthorized: () => void = () => {}
/** Called when the server rejects the stored token (expired or revoked) */
export const setUnauthorizedHandler = (fn: () => void) => {
  onUnauthorized = fn
}

/* ---------- Requests ---------- */

type ErrorBody = { error?: string; field?: string; issues?: { field: string; message: string }[] }

export async function api<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  const token = readSession()?.token
  let res: Response
  try {
    res = await fetch(`${BASE}${path}`, {
      method: init.method ?? 'GET',
      headers: {
        Accept: 'application/json',
        ...(init.body !== undefined && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
    })
  } catch {
    throw new ApiError(0, 'We can’t reach the Course Pay server right now. Check your connection and try again.')
  }

  if (res.status === 204) return undefined as T

  const data = (await res.json().catch(() => ({}))) as T & ErrorBody
  if (!res.ok) {
    if (res.status === 401 && token) {
      clearSession()
      onUnauthorized()
    }
    // Validation errors: surface the first problem against its field
    const first = data.issues?.[0]
    if (first) throw new ApiError(res.status, first.message, first.field)
    throw new ApiError(res.status, data.error ?? 'Something went wrong. Please try again.', data.field)
  }
  return data
}

/** A readable message for any error thrown while calling the API */
export const errorMessage = (err: unknown, fallback = 'Something went wrong. Please try again.') =>
  err instanceof ApiError ? err.message : fallback
