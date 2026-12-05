import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { seatLimit } from '@/lib/classes'
import { persistStorage } from '@/lib/storage'
import { getClassById } from '@/store/catalogue'
import type { CartItem, CourseClass } from '@/types'

/**
 * Cart policy: a cart line is one class in one session. Adding the same class
 * and session again adds seats to that line, capped by the class's
 * maxSeatsPerBooking and the session's remaining spots. A different session
 * becomes its own line.
 */
type AddResult = { status: 'added' | 'increased' | 'at-limit'; quantity: number; limit: number }

type CartState = {
  items: CartItem[]
  add: (classId: string, sessionId?: string, quantity?: number) => AddResult
  setQuantity: (key: string, quantity: number) => void
  remove: (key: string) => void
  clear: () => void
  /** Drop lines whose class is no longer in the catalogue */
  prune: (classIds: Set<string>) => void
}

const lineKey = (classId: string, sessionId?: string) => `${classId}::${sessionId ?? 'open'}`

const limitFor = (classId: string, sessionId?: string) => {
  const course = getClassById(classId)
  return course ? seatLimit(course, sessionId) : 1
}

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      add: (classId, sessionId, quantity = 1) => {
        const limit = limitFor(classId, sessionId)
        const key = lineKey(classId, sessionId)
        const existing = get().items.find((i) => i.key === key)

        if (existing) {
          if (existing.quantity >= limit) return { status: 'at-limit', quantity: existing.quantity, limit }
          const next = Math.min(limit, existing.quantity + quantity)
          set({ items: get().items.map((i) => (i.key === key ? { ...i, quantity: next } : i)) })
          return { status: 'increased', quantity: next, limit }
        }

        const next = Math.min(limit, Math.max(1, quantity))
        set({
          items: [...get().items, { key, classId, sessionId, quantity: next, addedAt: Date.now() }],
        })
        return { status: 'added', quantity: next, limit }
      },
      setQuantity: (key, quantity) =>
        set({
          items: get().items.map((i) =>
            i.key === key
              ? { ...i, quantity: Math.min(limitFor(i.classId, i.sessionId), Math.max(1, quantity)) }
              : i,
          ),
        }),
      remove: (key) => set({ items: get().items.filter((i) => i.key !== key) }),
      clear: () => set({ items: [] }),
      prune: (classIds) => {
        const items = get().items.filter((i) => classIds.has(i.classId))
        if (items.length !== get().items.length) set({ items })
      },
    }),
    {
      name: 'coursepay-cart',
      version: 1,
      storage: persistStorage,
    },
  ),
)

export const selectCartCount = (s: CartState) => s.items.reduce((n, i) => n + i.quantity, 0)

/** Cart lines joined with their class data; lines for unknown classes are skipped */
export function resolveCartLines(items: CartItem[], classes: CourseClass[]) {
  return items.flatMap((item) => {
    const course = classes.find((c) => c.id === item.classId)
    return course ? [{ item, course, lineTotal: course.price * item.quantity }] : []
  })
}

export type ResolvedCartLine = ReturnType<typeof resolveCartLines>[number]
