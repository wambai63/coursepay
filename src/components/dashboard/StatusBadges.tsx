import { CheckCircle2, Clock3, Flag, Hourglass } from 'lucide-react'
import { cn } from '@/lib/cn'
import type { BookingStatus, PaymentStatus } from '@/types'

/** Status is always shown as an icon and words, never colour alone */
const base = 'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.8125rem] font-semibold'

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  return status === 'paid' ? (
    <span className={cn(base, 'bg-success/10 text-success')}>
      <CheckCircle2 className="size-3.5" aria-hidden />
      Paid (demo)
    </span>
  ) : (
    <span className={cn(base, 'bg-accent/15 text-[#8a4b00]')}>
      <Hourglass className="size-3.5" aria-hidden />
      Awaiting transfer
    </span>
  )
}

export function OrderStatusBadge({ status }: { status: BookingStatus }) {
  if (status === 'confirmed')
    return (
      <span className={cn(base, 'bg-lavender text-brand')}>
        <CheckCircle2 className="size-3.5" aria-hidden />
        Confirmed
      </span>
    )
  if (status === 'reserved')
    return (
      <span className={cn(base, 'bg-lavender text-brand')}>
        <Clock3 className="size-3.5" aria-hidden />
        Reserved
      </span>
    )
  return (
    <span className={cn(base, 'bg-ink/5 text-ink')}>
      <Flag className="size-3.5" aria-hidden />
      Completed
    </span>
  )
}

/** `solid` for use over photographs, where a tinted badge would wash out */
export function SampleBadge({ solid = false }: { solid?: boolean }) {
  return (
    <span
      className={cn(
        'rounded-full px-2 py-0.5 text-[0.75rem] font-bold',
        solid ? 'bg-accent py-1 text-ink-heading' : 'bg-accent/15 text-[#8a4b00]',
      )}
      title="Example data seeded for the demo account"
    >
      Sample
    </span>
  )
}
