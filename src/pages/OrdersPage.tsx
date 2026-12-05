import { Receipt } from 'lucide-react'
import { DashboardHeader } from '@/components/dashboard/DashboardHeader'
import { OrderStatusBadge, PaymentStatusBadge, SampleBadge } from '@/components/dashboard/StatusBadges'
import { Button, ButtonLink } from '@/components/ui/Button'
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useMyOrders } from '@/hooks/useMyOrders'
import { formatNaira, formatShortDate } from '@/lib/currency'

export default function OrdersPage() {
  useDocumentTitle('Orders')
  const { orders, loading, failed, retry } = useMyOrders()

  return (
    <>
      <DashboardHeader title="Orders" description="Payment and booking history." />

      {loading ? (
        <LoadingState label="Loading your orders" />
      ) : failed ? (
        <ErrorState
          title="Your orders couldn’t load"
          description="We couldn’t reach the Course Pay server. Please try again in a moment."
          action={<Button onClick={retry}>Try again</Button>}
        />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={<Receipt aria-hidden />}
          title="No orders yet"
          description="When you complete a checkout, the order and its status will be listed here."
          action={<ButtonLink to="/classes">Explore Classes</ButtonLink>}
        />
      ) : (
        <>
          {/* Desktop: a real table */}
          <div className="hidden overflow-hidden rounded-[1.25rem] bg-white ring-1 ring-line md:block">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">Your orders</caption>
              <thead className="bg-lavender-card text-[0.8125rem] text-muted">
                <tr>
                  <th scope="col" className="px-5 py-3.5 font-semibold">Reference</th>
                  <th scope="col" className="px-5 py-3.5 font-semibold">Date</th>
                  <th scope="col" className="px-5 py-3.5 font-semibold">Items</th>
                  <th scope="col" className="px-5 py-3.5 text-right font-semibold">Amount</th>
                  <th scope="col" className="px-5 py-3.5 font-semibold">Payment</th>
                  <th scope="col" className="px-5 py-3.5 font-semibold">Booking</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {orders.map((o) => (
                  <tr key={o.id} className="align-top transition-colors duration-150 hover:bg-lavender-card/60">
                    <td className="px-5 py-4">
                      <span className="tabular font-semibold text-ink-heading">{o.reference}</span>
                      {o.sample && (
                        <span className="ml-2 align-middle">
                          <SampleBadge />
                        </span>
                      )}
                    </td>
                    <td className="tabular whitespace-nowrap px-5 py-4 text-ink">{formatShortDate(o.createdAt.slice(0, 10))}</td>
                    <td className="max-w-[16rem] px-5 py-4 text-ink">
                      {o.items.map((i) => (
                        <span key={`${i.classId}-${i.sessionId ?? 'open'}`} className="block truncate">
                          {i.title} × {i.quantity}
                        </span>
                      ))}
                    </td>
                    <td className="tabular whitespace-nowrap px-5 py-4 text-right font-semibold text-ink-heading">
                      {formatNaira(o.total)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4">
                      <PaymentStatusBadge status={o.paymentStatus} />
                    </td>
                    <td className="whitespace-nowrap px-5 py-4">
                      <OrderStatusBadge status={o.bookingStatus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Phones: stacked cards with the same fields */}
          <ul className="space-y-3 md:hidden">
            {orders.map((o) => (
              <li key={o.id} className="rounded-[1.25rem] bg-lavender-card p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="tabular font-semibold text-ink-heading">{o.reference}</p>
                    <p className="tabular text-sm text-muted">{formatShortDate(o.createdAt.slice(0, 10))}</p>
                  </div>
                  <p className="tabular text-lg font-bold text-ink-heading">{formatNaira(o.total)}</p>
                </div>
                <ul className="mt-3 text-sm text-ink">
                  {o.items.map((i) => (
                    <li key={`${i.classId}-${i.sessionId ?? 'open'}`}>
                      {i.title} × {i.quantity}
                    </li>
                  ))}
                </ul>
                <div className="mt-4 flex flex-wrap gap-2">
                  <PaymentStatusBadge status={o.paymentStatus} />
                  <OrderStatusBadge status={o.bookingStatus} />
                  {o.sample && <SampleBadge />}
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  )
}
