import { createJSONStorage, type StateStorage } from 'zustand/middleware'

/**
 * Web storage that never throws: private browsing, disabled storage or a
 * full quota fall back to in-memory behaviour instead of crashing the app.
 */
const memory = new Map<string, string>()

function safeStorage(kind: 'localStorage' | 'sessionStorage'): StateStorage {
  return {
    getItem: (name) => {
      try {
        return window[kind].getItem(name)
      } catch {
        return memory.get(`${kind}:${name}`) ?? null
      }
    },
    setItem: (name, value) => {
      try {
        window[kind].setItem(name, value)
      } catch {
        memory.set(`${kind}:${name}`, value)
      }
    },
    removeItem: (name) => {
      try {
        window[kind].removeItem(name)
      } catch {
        memory.delete(`${kind}:${name}`)
      }
    },
  }
}

export const safeLocal = safeStorage('localStorage')
export const safeSession = safeStorage('sessionStorage')

export const persistStorage = createJSONStorage(() => safeLocal)
export const sessionPersistStorage = createJSONStorage(() => safeSession)

/** Read and parse JSON from storage, falling back when missing or malformed */
export function readJSON<T>(store: StateStorage, key: string, fallback: T): T {
  try {
    const raw = store.getItem(key)
    return typeof raw === 'string' ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

export function writeJSON(store: StateStorage, key: string, value: unknown) {
  store.setItem(key, JSON.stringify(value))
}
