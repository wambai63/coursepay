import type { ReactNode } from 'react'
import { formatNaira } from '@/lib/currency'

/**
 * Totals. Course Pay defines no service fees in this demonstration, so none
 * are shown; add rows here only when a fee actually exists.
 */
export function OrderSummary({
  seats,
  subtotal,
  children,
  title = 'Order summary',
}: {
  seats: number
  subtotal: number
  children?: ReactNode
  title?: string
}) {
  return (
    <div className="rounded-[1.25rem] bg-white p-6 ring-1 ring-line">
      <h2 className="text-lg font-bold">{title}</h2>
      <dl className="mt-5 space-y-3 text-base">
        <div className="flex justify-between">
          <dt className="text-muted">
            Subtotal · {seats} {seats === 1 ? 'seat' : 'seats'}
          </dt>
          <dd className="tabular text-ink-heading">{formatNaira(subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-muted">Fees</dt>
          <dd className="text-ink-heading">None</dd>
        </div>
        <div className="flex items-baseline justify-between rounded-xl bg-lavender-card px-4 py-3">
          <dt className="font-semibold text-ink-heading">Total</dt>
          <dd className="tabular text-2xl font-bold text-brand">{formatNaira(subtotal)}</dd>
        </div>
      </dl>
      {children && <div className="mt-6">{children}</div>}
    </div>
  )
}
