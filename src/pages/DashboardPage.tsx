import { Link } from 'react-router'
import { ArrowRight, CalendarDays, Compass } from 'lucide-react'
import { DashboardHeader } from '@/components/dashboard/DashboardHeader'
import { OrderStatusBadge, PaymentStatusBadge, SampleBadge } from '@/components/dashboard/StatusBadges'
import { RevealGroup, RevealItem } from '@/components/motion/Reveal'
import { ButtonLink } from '@/components/ui/Button'
import { Button } from '@/components/ui/Button'
import { DemoNotice, EmptyState, ErrorState, LoadingState } from '@/components/ui/States'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useMyOrders } from '@/hooks/useMyOrders'
import { formatNaira, formatShortDate } from '@/lib/currency'
import { isDemoUser } from '@/lib/demo'

const greeting = () => {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'
}

export default function DashboardPage() {
  useDocumentTitle('Dashboard')
  const { user, orders, active, upcoming, loading, failed, retry } = useMyOrders()
  const firstName = user?.name.split(' ')[0] ?? ''
  const studentNames = [...new Set(orders.flatMap((o) => o.students.map((s) => s.name)))]

  const stats = [
    { label: 'Enrolled classes', value: String(active.length) },
    { label: 'Upcoming starts', value: String(upcoming.length) },
    { label: 'Orders', value: String(orders.length) },
  ]

  return (
    <>
      <DashboardHeader
        title={`${greeting()}, ${firstName}`}
        description={
          studentNames.length
            ? `Booking for ${studentNames.join(' and ')}.`
            : 'Your bookings and orders will appear here.'
        }
        action={
          <ButtonLink to="/classes" iconRight={<ArrowRight className="size-4" aria-hidden />}>
            Explore Classes
          </ButtonLink>
        }
      />

      {isDemoUser(user) && (
        <DemoNotice>
          You’re using the shared sample account. Anyone with the demo details can sign in and see bookings
          made with it.
        </DemoNotice>
      )}

      <RevealGroup as="ul" className="grid grid-cols-3 gap-3">
        {stats.map((s) => (
          <RevealItem as="li" key={s.label} className="rounded-[1.25rem] bg-lavender-card p-4 sm:p-5">
            <p className="text-[0.8125rem] leading-snug text-muted sm:text-sm">{s.label}</p>
            <p className="tabular mt-1 text-2xl font-bold sm:text-3xl tracking-[-0.02em] text-ink-heading">{s.value}</p>
          </RevealItem>
        ))}
      </RevealGroup>

      {loading ? (
        <LoadingState label="Loading your bookings" />
      ) : failed ? (
        <ErrorState
          title="Your bookings couldn’t load"
          description="We couldn’t reach the Course Pay server. Please try again in a moment."
          action={<Button onClick={retry}>Try again</Button>}
        />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={<Compass aria-hidden />}
          title="No bookings yet"
          description="Find a class your child will love. Once you book, it will show up here with its schedule."
          action={<ButtonLink to="/classes">Explore Classes</ButtonLink>}
        />
      ) : (
        <div className="grid gap-6 xl:grid-cols-[1.2fr_1fr]">
          <section aria-labelledby="upcoming-title" className="rounded-[1.25rem] bg-lavender-card p-6">
            <div className="flex items-center justify-between">
              <h2 id="upcoming-title" className="text-lg font-bold">
                Upcoming activities
              </h2>
              <Link to="/dashboard/classes" className="text-sm font-semibold text-brand underline-offset-4 hover:underline">
                All classes
              </Link>
            </div>
            {upcoming.length ? (
              <ul className="mt-5 space-y-3">
                {upcoming.slice(0, 3).map((e) => (
                  <li key={`${e.order.id}-${e.classId}`} className="flex items-center gap-4 rounded-xl bg-white p-3">
                    <div className="flex w-14 shrink-0 flex-col items-center rounded-lg bg-lavender py-2 text-center">
                      <span className="text-[0.75rem] font-semibold uppercase text-brand">
                        {new Date(`${e.startDate}T00:00:00`).toLocaleDateString('en-NG', { month: 'short' })}
                      </span>
                      <span className="tabular text-xl font-bold leading-none text-ink-heading">
                        {new Date(`${e.startDate}T00:00:00`).getDate()}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-base font-semibold text-ink-heading">{e.title}</p>
                      <p className="truncate text-sm text-muted">
                        {e.sessionLabel} · {e.students.map((s) => s.name.split(' ')[0]).join(', ')}
                      </p>
                    </div>
                    {e.order.sample && <SampleBadge />}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-5 flex items-center gap-2 text-base text-muted">
                <CalendarDays className="size-5" aria-hidden />
                No upcoming start dates.
              </p>
            )}
          </section>

          <section aria-labelledby="recent-title" className="rounded-[1.25rem] bg-lavender-card p-6">
            <div className="flex items-center justify-between">
              <h2 id="recent-title" className="text-lg font-bold">
                Recent orders
              </h2>
              <Link to="/dashboard/orders" className="text-sm font-semibold text-brand underline-offset-4 hover:underline">
                Order history
              </Link>
            </div>
            <ul className="mt-5 space-y-3">
              {orders.slice(0, 3).map((o) => (
                <li key={o.id} className="rounded-xl bg-white p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="tabular text-sm font-semibold text-ink-heading">{o.reference}</p>
                    <p className="tabular text-base font-bold text-ink-heading">{formatNaira(o.total)}</p>
                  </div>
                  <p className="mt-1 truncate text-sm text-muted">
                    {formatShortDate(o.createdAt.slice(0, 10))} · {o.items.map((i) => i.title).join(', ')}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <PaymentStatusBadge status={o.paymentStatus} />
                    <OrderStatusBadge status={o.bookingStatus} />
                    {o.sample && <SampleBadge />}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}
    </>
  )
}
