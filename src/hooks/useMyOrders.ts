import { useEffect, useMemo } from 'react'
import { useAuth } from '@/store/auth'
import { useOrders } from '@/store/orders'
import type { Order, OrderItem } from '@/types'

export type Enrolment = OrderItem & {
  order: Order
  students: Order['students']
  status: Order['bookingStatus']
}

const todayISO = () => new Date().toISOString().slice(0, 10)

/** The signed-in user's orders from the API, flattened into enrolments for the dashboard */
export function useMyOrders() {
  const user = useAuth((s) => s.user)
  const { orders: loaded, status, userId, load } = useOrders()

  // Fetch on every visit to a dashboard page, so new bookings and status changes show up
  useEffect(() => {
    if (user) void load(user.id)
  }, [user, load])

  const orders = user && userId === user.id ? loaded : []
  /** True until the first response arrives; later refreshes keep showing the list */
  const loading = Boolean(user) && orders.length === 0 && (status === 'idle' || status === 'loading')
  const failed = status === 'error' && orders.length === 0

  return useMemo(() => {
    const enrolments: Enrolment[] = orders.flatMap((order) =>
      order.items.map((item) => ({ ...item, order, students: order.students, status: order.bookingStatus })),
    )
    const today = todayISO()
    const active = enrolments.filter((e) => e.status !== 'completed')
    const upcoming = active
      .filter((e) => e.startDate && e.startDate >= today)
      .sort((a, b) => (a.startDate ?? '').localeCompare(b.startDate ?? ''))
    const retry = () => user && load(user.id)
    return { user, orders, enrolments, active, upcoming, loading, failed, retry }
  }, [orders, user, loading, failed, load])
}
