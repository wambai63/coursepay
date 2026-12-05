import { Link } from 'react-router'
import { BookOpen, CalendarDays, Users } from 'lucide-react'
import { DashboardHeader } from '@/components/dashboard/DashboardHeader'
import { OrderStatusBadge, SampleBadge } from '@/components/dashboard/StatusBadges'
import { RevealGroup, RevealItem } from '@/components/motion/Reveal'
import { Button, ButtonLink } from '@/components/ui/Button'
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useMyOrders } from '@/hooks/useMyOrders'
import { formatShortDate } from '@/lib/currency'

export default function MyClassesPage() {
  useDocumentTitle('My Classes')
  const { enrolments, loading, failed, retry } = useMyOrders()

  return (
    <>
      <DashboardHeader title="My Classes" description="Every class booked through your account." />

      {loading ? (
        <LoadingState label="Loading your classes" />
      ) : failed ? (
        <ErrorState
          title="Your classes couldn’t load"
          description="We couldn’t reach the Course Pay server. Please try again in a moment."
          action={<Button onClick={retry}>Try again</Button>}
        />
      ) : enrolments.length === 0 ? (
        <EmptyState
          icon={<BookOpen aria-hidden />}
          title="No classes yet"
          description="Classes you book will appear here with their schedule and status."
          action={<ButtonLink to="/classes">Explore Classes</ButtonLink>}
        />
      ) : (
        <RevealGroup as="ul" className="grid gap-5 md:grid-cols-2" amount={0.1}>
          {enrolments.map((e) => (
            <RevealItem as="li" key={`${e.order.id}-${e.classId}-${e.sessionId ?? 'open'}`}>
              <article className="group relative flex h-full flex-col overflow-hidden rounded-[1.25rem] bg-lavender-card">
                <div className="relative aspect-[16/9] overflow-hidden">
                  <img
                    src={e.image}
                    alt=""
                    width={960}
                    height={540}
                    loading="lazy"
                    className="size-full object-cover transition-transform duration-700 ease-[var(--ease-out)] [@media(hover:hover)]:group-hover:scale-[1.04]"
                  />
                  <div className="absolute left-3 top-3 flex gap-2">
                    <span className="rounded-full bg-white">
                      <OrderStatusBadge status={e.status} />
                    </span>
                    {e.order.sample && <SampleBadge solid />}
                  </div>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h2 className="text-lg font-semibold">
                    <Link
                      to={`/classes/${e.classId}`}
                      className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:rounded-[1.25rem] focus-visible:after:outline-2 focus-visible:after:outline-brand"
                    >
                      {e.title}
                    </Link>
                  </h2>
                  <dl className="mt-3 space-y-1.5 text-sm text-ink">
                    <div className="flex items-center gap-2">
                      <dt className="sr-only">Students</dt>
                      <Users className="size-4 text-brand" aria-hidden />
                      <dd>{e.students.map((s) => s.name).join(', ')}</dd>
                    </div>
                    <div className="flex items-center gap-2">
                      <dt className="sr-only">Schedule</dt>
                      <CalendarDays className="size-4 text-brand" aria-hidden />
                      <dd>
                        {e.sessionLabel ?? 'Dates to be confirmed'}
                        {e.startDate && ` · from ${formatShortDate(e.startDate)}`}
                      </dd>
                    </div>
                  </dl>
                  <p className="mt-auto pt-4 text-sm text-muted">
                    Order <span className="tabular">{e.order.reference}</span>
                  </p>
                </div>
              </article>
            </RevealItem>
          ))}
        </RevealGroup>
      )}
    </>
  )
}
