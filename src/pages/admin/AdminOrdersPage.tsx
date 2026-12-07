import { useEffect, useState } from 'react'
import { CheckCircle2, ChevronLeft, ChevronRight, Receipt, Search } from 'lucide-react'
import { DashboardHeader } from '@/components/dashboard/DashboardHeader'
import { OrderStatusBadge, PaymentStatusBadge } from '@/components/dashboard/StatusBadges'
import { Button } from '@/components/ui/Button'
import { Input, Select } from '@/components/ui/Field'
import { Modal } from '@/components/ui/Modal'
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States'
import { useApiData } from '@/hooks/useApiData'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { api, errorMessage } from '@/lib/api'
import { formatNaira, formatShortDate } from '@/lib/currency'
import { toast } from '@/store/toast'
import type { BookingStatus, Order, OrderStats, PaymentStatus } from '@/types'

const PAGE_SIZE = 20

type OrdersResponse = { orders: Order[]; total: number; page: number; limit: number }

const paymentOptions = [
  { value: '', label: 'All payments' },
  { value: 'awaiting', label: 'Awaiting payment' },
  { value: 'paid', label: 'Paid' },
] as const

const bookingOptions = [
  { value: '', label: 'All bookings' },
  { value: 'reserved', label: 'Reserved' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'completed', label: 'Completed' },
] as const

/** Waits until typing pauses before searching */
function useDebounced<T>(value: T, ms = 300) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const t = window.setTimeout(() => setDebounced(value), ms)
    return () => window.clearTimeout(t)
  }, [value, ms])
  return debounced
}

const seatsIn = (o: Order) => o.items.reduce((n, i) => n + i.quantity, 0)

export default function AdminOrdersPage() {
  useDocumentTitle('Admin · Orders')
  const [search, setSearch] = useState('')
  const [payment, setPayment] = useState('')
  const [booking, setBooking] = useState('')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<Order | null>(null)
  const q = useDebounced(search.trim())

  // Any filter change starts again from the first page
  useEffect(() => setPage(1), [q, payment, booking])

  const params = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE) })
  if (q) params.set('q', q)
  if (payment) params.set('paymentStatus', payment)
  if (booking) params.set('bookingStatus', booking)

  const list = useApiData<OrdersResponse>(`/orders?${params}`)
  const stats = useApiData<OrderStats>('/orders/stats')

  /** Apply a status change and refresh the list and totals */
  const updateStatus = async (order: Order, changes: { paymentStatus?: PaymentStatus; bookingStatus?: BookingStatus }) => {
    try {
      const updated = await api<Order>(`/orders/${encodeURIComponent(order.reference)}/status`, {
        method: 'PATCH',
        body: changes,
      })
      list.setData((d) => d && { ...d, orders: d.orders.map((o) => (o.id === updated.id ? updated : o)) })
      setSelected((s) => (s?.id === updated.id ? updated : s))
      void stats.reload()
      toast({ tone: 'success', title: `Order ${updated.reference} updated` })
      return true
    } catch (err) {
      toast({ tone: 'error', title: 'The order wasn’t updated', description: errorMessage(err) })
      return false
    }
  }

  const s = stats.data
  const tiles = [
    { label: 'Orders', value: s ? String(s.orders) : '–' },
    { label: 'Awaiting payment', value: s ? String(s.awaiting) : '–', note: s ? formatNaira(s.awaitingRevenue) : '' },
    { label: 'Paid revenue', value: s ? formatNaira(s.paidRevenue) : '–' },
    { label: 'Seats booked', value: s ? String(s.seats) : '–' },
  ]

  const data = list.data
  const pages = data ? Math.max(1, Math.ceil(data.total / PAGE_SIZE)) : 1
  const filtered = Boolean(q || payment || booking)

  return (
    <>
      <DashboardHeader title="Orders" description="Every booking on Course Pay. Mark orders paid once payment arrives." />

      <ul className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {tiles.map((t) => (
          <li key={t.label} className="rounded-[1.25rem] bg-lavender-card p-4 sm:p-5">
            <p className="text-[0.8125rem] leading-snug text-muted sm:text-sm">{t.label}</p>
            <p className="tabular mt-1 text-2xl font-bold tracking-[-0.02em] text-ink-heading">{t.value}</p>
            {t.note && <p className="tabular mt-0.5 text-sm text-muted">{t.note} due</p>}
          </li>
        ))}
      </ul>

      <div className="grid gap-3 sm:grid-cols-[1fr_12rem_12rem]">
        <Input
          label="Search orders"
          type="search"
          placeholder="Reference, parent name or email"
          icon={<Search className="size-4" aria-hidden />}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <Select label="Payment" options={paymentOptions} value={payment} onChange={(e) => setPayment(e.target.value)} />
        <Select label="Booking" options={bookingOptions} value={booking} onChange={(e) => setBooking(e.target.value)} />
      </div>

      {list.loading && !data ? (
        <LoadingState label="Loading orders" />
      ) : list.error && !data ? (
        <ErrorState title="Orders couldn’t load" description={list.error} action={<Button onClick={list.reload}>Try again</Button>} />
      ) : !data || data.orders.length === 0 ? (
        <EmptyState
          icon={<Receipt aria-hidden />}
          title={filtered ? 'No orders match' : 'No orders yet'}
          description={filtered ? 'Try a different search or filter.' : 'Bookings will appear here as soon as parents check out.'}
        />
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-x-auto rounded-[1.25rem] bg-white ring-1 ring-line md:block">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">All orders</caption>
              <thead className="bg-lavender-card text-[0.8125rem] text-muted">
                <tr>
                  <th scope="col" className="px-4 py-3.5 font-semibold">Reference</th>
                  <th scope="col" className="px-4 py-3.5 font-semibold">Parent</th>
                  <th scope="col" className="px-4 py-3.5 font-semibold">Classes</th>
                  <th scope="col" className="px-4 py-3.5 text-right font-semibold">Total</th>
                  <th scope="col" className="px-4 py-3.5 font-semibold">Status</th>
                  <th scope="col" className="px-4 py-3.5 text-right font-semibold">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {data.orders.map((o) => (
                  <tr key={o.id} className="align-top hover:bg-lavender-card/60">
                    <td className="px-4 py-4">
                      <button
                        type="button"
                        onClick={() => setSelected(o)}
                        className="tabular font-semibold text-brand underline-offset-4 hover:underline"
                      >
                        {o.reference}
                      </button>
                      <p className="tabular mt-0.5 text-muted">{formatShortDate(o.createdAt.slice(0, 10))}</p>
                    </td>
                    <td className="max-w-[14rem] px-4 py-4">
                      <p className="truncate font-medium text-ink-heading">{o.parent.name}</p>
                      <p className="truncate text-muted">{o.parent.email}</p>
                    </td>
                    <td className="max-w-[16rem] px-4 py-4 text-ink">
                      {o.items.map((i) => (
                        <span key={`${i.classId}-${i.sessionId ?? 'open'}`} className="block truncate">
                          {i.title} × {i.quantity}
                        </span>
                      ))}
                    </td>
                    <td className="tabular whitespace-nowrap px-4 py-4 text-right font-semibold text-ink-heading">
                      {formatNaira(o.total)}
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex flex-col items-start gap-1.5">
                        <PaymentStatusBadge status={o.paymentStatus} />
                        <OrderStatusBadge status={o.bookingStatus} />
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-right">
                      <QuickAction order={o} onUpdate={updateStatus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Phones */}
          <ul className="space-y-3 md:hidden">
            {data.orders.map((o) => (
              <li key={o.id} className="rounded-[1.25rem] bg-lavender-card p-5">
                <div className="flex items-start justify-between gap-3">
                  <button type="button" onClick={() => setSelected(o)} className="text-left">
                    <span className="tabular block font-semibold text-brand">{o.reference}</span>
                    <span className="block text-sm text-muted">
                      {o.parent.name} · {formatShortDate(o.createdAt.slice(0, 10))}
                    </span>
                  </button>
                  <p className="tabular text-lg font-bold text-ink-heading">{formatNaira(o.total)}</p>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <PaymentStatusBadge status={o.paymentStatus} />
                  <OrderStatusBadge status={o.bookingStatus} />
                </div>
                <div className="mt-4">
                  <QuickAction order={o} onUpdate={updateStatus} />
                </div>
              </li>
            ))}
          </ul>

          {pages > 1 && (
            <nav aria-label="Pages" className="flex items-center justify-between gap-3">
              <p className="tabular text-sm text-muted">
                Page {page} of {pages} · {data.total} orders
              </p>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  iconLeft={<ChevronLeft className="size-4" aria-hidden />}
                >
                  Previous
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={page >= pages}
                  onClick={() => setPage((p) => p + 1)}
                  iconRight={<ChevronRight className="size-4" aria-hidden />}
                >
                  Next
                </Button>
              </div>
            </nav>
          )}
        </>
      )}

      <OrderDetails order={selected} onClose={() => setSelected(null)} onUpdate={updateStatus} />
    </>
  )
}

type UpdateFn = (
  order: Order,
  changes: { paymentStatus?: PaymentStatus; bookingStatus?: BookingStatus },
) => Promise<boolean>

/** The next sensible step for an order: confirm payment, then mark the class completed */
function QuickAction({ order, onUpdate }: { order: Order; onUpdate: UpdateFn }) {
  const [busy, setBusy] = useState(false)
  const run = async (changes: Parameters<UpdateFn>[1]) => {
    setBusy(true)
    await onUpdate(order, changes)
    setBusy(false)
  }
  if (order.paymentStatus === 'awaiting') {
    return (
      <Button size="sm" loading={busy} onClick={() => run({ paymentStatus: 'paid', bookingStatus: 'confirmed' })}>
        Mark as paid
      </Button>
    )
  }
  if (order.bookingStatus !== 'completed') {
    return (
      <Button size="sm" variant="secondary" loading={busy} onClick={() => run({ bookingStatus: 'completed' })}>
        Mark completed
      </Button>
    )
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-success">
      <CheckCircle2 className="size-4" aria-hidden />
      Done
    </span>
  )
}

/** Full order details, with both statuses editable */
function OrderDetails({ order, onClose, onUpdate }: { order: Order | null; onClose: () => void; onUpdate: UpdateFn }) {
  const [payment, setPayment] = useState<PaymentStatus>('awaiting')
  const [booking, setBooking] = useState<BookingStatus>('reserved')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (order) {
      setPayment(order.paymentStatus)
      setBooking(order.bookingStatus)
    }
  }, [order])

  if (!order) return null
  const changed = payment !== order.paymentStatus || booking !== order.bookingStatus

  const save = async () => {
    setSaving(true)
    const ok = await onUpdate(order, { paymentStatus: payment, bookingStatus: booking })
    setSaving(false)
    if (ok) onClose()
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={`Order ${order.reference}`}
      description={`Placed ${formatShortDate(order.createdAt.slice(0, 10))} · ${order.paymentMethod === 'card' ? 'Card' : 'Bank transfer'}`}
      footer={
        <>
          <Button variant="secondary" className="flex-1" onClick={onClose}>
            Close
          </Button>
          <Button className="flex-1" onClick={save} loading={saving} disabled={!changed}>
            Save status
          </Button>
        </>
      }
    >
      <div className="space-y-6 text-base">
        <section>
          <h3 className="text-sm font-semibold text-muted">Parent or guardian</h3>
          <p className="mt-1 font-semibold text-ink-heading">{order.parent.name}</p>
          <p className="text-ink">
            <a href={`mailto:${order.parent.email}`} className="text-brand underline-offset-4 hover:underline">
              {order.parent.email}
            </a>{' '}
            · {order.parent.phone}
          </p>
        </section>

        <section>
          <h3 className="text-sm font-semibold text-muted">
            {order.students.length === 1 ? 'Student' : `Students (${order.students.length})`}
          </h3>
          <ul className="mt-1 text-ink">
            {order.students.map((s, i) => (
              <li key={i}>
                {s.name}, age {s.age}
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h3 className="text-sm font-semibold text-muted">Classes ({seatsIn(order)} seats)</h3>
          <ul className="mt-1 space-y-1.5">
            {order.items.map((i) => (
              <li key={`${i.classId}-${i.sessionId ?? 'open'}`} className="flex justify-between gap-3">
                <span className="min-w-0 text-ink">
                  <span className="font-medium text-ink-heading">{i.title}</span> × {i.quantity}
                  <span className="block text-sm text-muted">{i.sessionLabel ?? 'Dates to be confirmed'}</span>
                </span>
                <span className="tabular shrink-0 font-semibold text-ink-heading">{formatNaira(i.unitPrice * i.quantity)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 flex justify-between border-t border-line pt-3 font-semibold text-ink-heading">
            <span>Total</span>
            <span className="tabular">{formatNaira(order.total)}</span>
          </p>
        </section>

        {order.notes && (
          <section>
            <h3 className="text-sm font-semibold text-muted">Notes from the parent</h3>
            <p className="mt-1 whitespace-pre-line text-ink">{order.notes}</p>
          </section>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="Payment"
            options={paymentOptions.slice(1)}
            value={payment}
            onChange={(e) => setPayment(e.target.value as PaymentStatus)}
          />
          <Select
            label="Booking"
            options={bookingOptions.slice(1)}
            value={booking}
            onChange={(e) => setBooking(e.target.value as BookingStatus)}
          />
        </div>
      </div>
    </Modal>
  )
}
