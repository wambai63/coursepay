import { create } from 'zustand'
import {
  api,
  ApiError,
  clearSession,
  readSession,
  saveSession,
  setUnauthorizedHandler,
  updateSessionUser,
} from '@/lib/api'
import type { AccountType, User } from '@/types'

type AuthResponse = { token: string; user: User }

type AuthState = {
  user: User | null
  signIn: (email: string, password: string, remember: boolean) => Promise<User>
  register: (input: { name: string; email: string; password: string; accountType: AccountType }) => Promise<User>
  signOut: () => Promise<void>
  updateProfile: (changes: Pick<User, 'name' | 'email' | 'phone' | 'accountType'>) => Promise<User>
  /** Re-check the stored session with the server */
  refresh: () => Promise<void>
}

/**
 * Signed-in user, backed by the API. The user is cached with the token so the
 * interface can render immediately on load; `refresh` then confirms it.
 */
export const useAuth = create<AuthState>()((set, get) => ({
  user: readSession()?.user ?? null,

  signIn: async (email, password, remember) => {
    const { token, user } = await api<AuthResponse>('/auth/login', { method: 'POST', body: { email, password } })
    saveSession({ token, user }, remember)
    set({ user })
    return user
  },

  register: async (input) => {
    const { token, user } = await api<AuthResponse>('/auth/register', { method: 'POST', body: input })
    saveSession({ token, user }, true)
    set({ user })
    return user
  },

  signOut: async () => {
    clearSession()
    set({ user: null })
  },

  updateProfile: async (changes) => {
    if (!get().user) throw new ApiError(401, 'Please sign in again.')
    const user = await api<User>('/auth/me', { method: 'PATCH', body: { ...changes, phone: changes.phone ?? '' } })
    updateSessionUser(user)
    set({ user })
    return user
  },

  refresh: async () => {
    if (!readSession()) return
    try {
      const user = await api<User>('/auth/me')
      updateSessionUser(user)
      set({ user })
    } catch {
      // A 401 already signs the user out (see below); other failures keep the cached user
    }
  },
}))

// An expired or rejected token signs the user out everywhere in the app
setUnauthorizedHandler(() => useAuth.setState({ user: null }))
