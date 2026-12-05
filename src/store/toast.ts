import { create } from 'zustand'

export type ToastTone = 'success' | 'info' | 'error'

export type Toast = {
  id: number
  tone: ToastTone
  title: string
  description?: string
  action?: { label: string; href: string }
}

type ToastState = {
  toasts: Toast[]
  push: (toast: Omit<Toast, 'id'>) => void
  dismiss: (id: number) => void
}

let nextId = 1
const TOAST_LIFETIME = 4200

export const useToasts = create<ToastState>()((set, get) => ({
  toasts: [],
  push: (toast) => {
    const id = nextId++
    // Keep the stack short: the newest three are enough context
    set({ toasts: [...get().toasts, { ...toast, id }].slice(-3) })
    window.setTimeout(() => get().dismiss(id), TOAST_LIFETIME)
  },
  dismiss: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),
}))

/** Call from anywhere, no hook required */
export const toast = (t: Omit<Toast, 'id'>) => useToasts.getState().push(t)
