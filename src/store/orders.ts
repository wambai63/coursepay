import { create } from 'zustand'
import { api } from '@/lib/api'
import type { Order } from '@/types'

type OrdersState = {
  orders: Order[]
  status: 'idle' | 'loading' | 'ready' | 'error'
  /** Whose orders are loaded, so switching accounts never shows the wrong list */
  userId: string | null
  load: (userId: string) => Promise<void>
  reset: () => void
}

/** The signed-in user's orders, from GET /api/orders/mine */
export const useOrders = create<OrdersState>()((set, get) => ({
  orders: [],
  status: 'idle',
  userId: null,
  load: async (userId) => {
    if (get().userId !== userId) set({ orders: [], userId })
    set({ status: 'loading' })
    try {
      const orders = await api<Order[]>('/orders/mine')
      if (get().userId === userId) set({ orders, status: 'ready' })
    } catch {
      if (get().userId === userId) set({ status: 'error' })
    }
  },
  reset: () => set({ orders: [], status: 'idle', userId: null }),
}))
