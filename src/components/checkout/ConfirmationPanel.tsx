import { useState } from 'react'
import { motion } from 'framer-motion'
import { Check, Copy } from 'lucide-react'
import { ButtonLink } from '@/components/ui/Button'
import { DemoNotice } from '@/components/ui/States'
import { OrderStatusBadge, PaymentStatusBadge } from '@/components/dashboard/StatusBadges'
import { formatNaira } from '@/lib/currency'
import { useAuth } from '@/store/auth'
import type { Order } from '@/types'

/** The success moment: seen once per order, so it earns a small drawn check. */
export function ConfirmationPanel({ order }: { order: Order }) {
  const user = useAuth((s) => s.user)
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(order.reference)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      /* Clipboard unavailable: the reference stays visible to copy by hand */
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="text-center">
        <motion.span
          className="mx-auto flex size-20 items-center justify-center rounded-full bg-success/10 text-success"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', duration: 0.5, bounce: 0.3 }}
        >
          <svg viewBox="0 0 24 24" className="size-10" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <motion.path
              d="M5 12.5l4.5 4.5L19 7.5"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.45, delay: 0.2, ease: [0.23, 1, 0.32, 1] }}
            />
          </svg>
        </motion.span>
        <h1 className="mt-6 text-display font-bold">
          {order.paymentStatus === 'paid' ? 'Booking confirmed' : 'Booking reserved'}
        </h1>
        <p className="mt-3 text-lg text-ink">
          {order.paymentStatus === 'paid'
            ? 'Payment is confirmed and the places are booked.'
            : 'Your places are reserved. We’ll confirm the booking once payment is received.'}
        </p>
      </div>

      <div className="mt-10 rounded-[1.5rem] bg-lavender-card p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-muted">Order reference</p>
            <p className="tabular mt-0.5 text-xl font-bold tracking-wide text-ink-heading">{order.reference}</p>
          </div>
          <button
            type="button"
            onClick={copy}
            className="pressable inline-flex h-10 items-center gap-2 rounded-full bg-white px-4 text-sm font-semibold text-brand ring-1 ring-inset ring-line hover:ring-brand/40"
          >
            {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
            <span aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          <PaymentStatusBadge status={order.paymentStatus} />
          <OrderStatusBadge status={order.bookingStatus} />
        </div>

        <h2 className="mt-8 text-base font-semibold">Classes</h2>
        <ul className="mt-3 space-y-3">
          {order.items.map((item) => (
            <li key={`${item.classId}-${item.sessionId ?? 'open'}`} className="flex items-center gap-4 rounded-xl bg-white p-3">
              <img src={item.image} alt="" width={96} height={72} className="aspect-[4/3] w-16 shrink-0 rounded-lg object-cover" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-base font-semibold text-ink-heading">{item.title}</p>
                <p className="truncate text-sm text-muted">
                  {item.sessionLabel ?? 'Dates to be confirmed'} · {item.quantity} {item.quantity === 1 ? 'seat' : 'seats'}
                </p>
              </div>
              <p className="tabular shrink-0 text-base font-semibold text-ink-heading">
                {formatNaira(item.unitPrice * item.quantity)}
              </p>
            </li>
          ))}
        </ul>

        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          <div>
            <h2 className="text-base font-semibold">{order.students.length > 1 ? 'Students' : 'Student'}</h2>
            <ul className="mt-2 space-y-1 text-base text-ink">
              {order.students.map((s, i) => (
                <li key={i}>
                  {s.name}, age {s.age}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-base font-semibold">Parent or guardian</h2>
            <p className="mt-2 text-base text-ink">{order.parent.name}</p>
            <p className="text-sm text-muted">{order.parent.email}</p>
          </div>
        </div>

        <div className="mt-8 flex items-baseline justify-between rounded-xl bg-white px-4 py-3">
          <span className="font-semibold text-ink-heading">
            {order.paymentStatus === 'paid' ? 'Total paid' : 'Total due'}
          </span>
          <span className="tabular text-2xl font-bold text-brand">{formatNaira(order.total)}</span>
        </div>
      </div>

      <DemoNotice className="mt-6">
        Your booking is saved. Online payment isn’t connected yet, so no money has been taken; Course Pay will
        mark the order as paid once payment is received.
      </DemoNotice>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
        {user ? (
          <ButtonLink to="/dashboard/orders" size="lg">
            View in dashboard
          </ButtonLink>
        ) : (
          <ButtonLink to="/register" size="lg">
            Create an account to track it
          </ButtonLink>
        )}
        <ButtonLink to="/classes" size="lg" variant="secondary">
          Continue exploring
        </ButtonLink>
      </div>
      {!user && (
        <p className="mt-4 text-center text-sm text-muted">
          Sign up or sign in with {order.parent.email} and this order will appear in your dashboard.
        </p>
      )}
    </div>
  )
}
