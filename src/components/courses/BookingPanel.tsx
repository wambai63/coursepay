import { useId, useState } from 'react'
import { CalendarClock, Check, ShoppingBag } from 'lucide-react'
import { Button, ButtonLink } from '@/components/ui/Button'
import { QuantityStepper } from '@/components/ui/QuantityStepper'
import { useAddToCart } from '@/hooks/useAddToCart'
import { seatLimit } from '@/lib/classes'
import { formatNaira, formatShortDate } from '@/lib/currency'
import { cn } from '@/lib/cn'
import type { CourseClass } from '@/types'

/**
 * Session choice, seats and total. Full sessions can't be selected and the
 * seat count is capped by both the class and the session's remaining spots.
 * Classes without dates offer an honest "reserve, dates to be confirmed" path.
 */
export function BookingPanel({ course }: { course: CourseClass }) {
  const addToCart = useAddToCart()
  const groupId = useId()
  const firstOpen = course.sessions.find((s) => s.spotsLeft > 0)
  const [sessionId, setSessionId] = useState<string | undefined>(firstOpen?.id)
  const [seats, setSeats] = useState(1)
  const [added, setAdded] = useState(false)

  const hasSessions = course.sessions.length > 0
  const allFull = hasSessions && !firstOpen
  const limit = seatLimit(course, sessionId)
  const safeSeats = Math.min(seats, limit)
  const total = course.price * safeSeats

  const onAdd = () => {
    const result = addToCart(course, hasSessions ? sessionId : undefined, safeSeats)
    if (result.status !== 'at-limit') {
      setAdded(true)
      window.setTimeout(() => setAdded(false), 2200)
    }
  }

  return (
    <div className="rounded-[1.25rem] bg-white p-6 ring-1 ring-line lg:shadow-float lg:ring-0">
      <p className="flex items-baseline gap-2">
        <span className="tabular text-3xl font-bold tracking-[-0.02em] text-ink-heading">{formatNaira(course.price)}</span>
        <span className="text-sm text-muted">per child · {course.duration}</span>
      </p>

      {hasSessions ? (
        <fieldset className="mt-6 border-0 p-0">
          <legend id={groupId} className="mb-3 text-sm font-semibold text-ink-heading">
            Choose a session
          </legend>
          <div className="space-y-2" role="radiogroup" aria-labelledby={groupId}>
            {course.sessions.map((s) => {
              const full = s.spotsLeft <= 0
              const selected = s.id === sessionId
              return (
                <label
                  key={s.id}
                  className={cn(
                    'flex cursor-pointer items-start gap-3 rounded-xl p-3.5 ring-1 ring-inset transition-[box-shadow,background-color] duration-200',
                    selected ? 'bg-lavender ring-2 ring-brand' : 'ring-line hover:ring-brand/40',
                    full && 'cursor-not-allowed opacity-50',
                  )}
                >
                  <input
                    type="radio"
                    name={`session-${course.id}`}
                    value={s.id}
                    checked={selected}
                    disabled={full}
                    onChange={() => {
                      setSessionId(s.id)
                      setSeats((n) => Math.min(n, seatLimit(course, s.id)))
                    }}
                    className="mt-1 size-4 shrink-0 accent-brand"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block text-base font-semibold text-ink-heading">{s.label}</span>
                    <span className="mt-0.5 block text-sm text-muted">
                      Starts {formatShortDate(s.startDate)} ·{' '}
                      {full ? 'Full' : s.spotsLeft <= 3 ? `Only ${s.spotsLeft} spots left` : `${s.spotsLeft} spots left`}
                    </span>
                  </span>
                </label>
              )
            })}
          </div>
        </fieldset>
      ) : (
        <div className="mt-6 flex items-start gap-3 rounded-xl bg-lavender p-4">
          <CalendarClock className="mt-0.5 size-5 shrink-0 text-brand" aria-hidden />
          <div className="text-sm leading-relaxed text-ink">
            <p className="font-semibold text-ink-heading">Dates to be confirmed</p>
            <p className="mt-0.5">
              No sessions are scheduled in this demonstration. You can reserve a place and the dates would be
              confirmed before the class starts.
            </p>
          </div>
        </div>
      )}

      <div className="mt-6 flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-ink-heading">Children</p>
          <p className="text-[0.8125rem] text-muted">Up to {limit} per booking</p>
        </div>
        <QuantityStepper value={safeSeats} max={limit} onChange={setSeats} label="Number of children" />
      </div>

      <div className="mt-6 flex items-baseline justify-between rounded-xl bg-lavender-card px-4 py-3">
        <span className="text-base text-ink">Total</span>
        <span className="tabular text-xl font-bold text-ink-heading" aria-live="polite">
          {formatNaira(total)}
        </span>
      </div>

      <Button
        size="lg"
        className="mt-5 w-full"
        onClick={onAdd}
        disabled={allFull}
        iconLeft={added ? <Check className="size-5" aria-hidden /> : <ShoppingBag className="size-5" aria-hidden />}
      >
        {allFull ? 'All sessions are full' : added ? 'Added to cart' : hasSessions ? 'Add to Cart' : 'Reserve a place'}
      </Button>
      {added && (
        <ButtonLink to="/cart" variant="ghost" className="mt-2 w-full">
          Go to cart
        </ButtonLink>
      )}
    </div>
  )
}
