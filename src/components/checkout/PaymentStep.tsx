import { useState } from 'react'
import { ArrowLeft, Building2, CreditCard, Lock, Smartphone } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { DemoNotice } from '@/components/ui/States'
import { formatNaira } from '@/lib/currency'
import { cn } from '@/lib/cn'
import { useCheckout } from '@/store/checkout'
import type { PaymentMethod } from '@/types'

const methods: { id: PaymentMethod | 'ussd'; label: string; description: string; icon: typeof CreditCard; disabled?: boolean }[] = [
  { id: 'card', label: 'Card', description: 'Pay by card (provider coming soon)', icon: CreditCard },
  { id: 'transfer', label: 'Bank transfer', description: 'Reserve now, pay by transfer', icon: Building2 },
  { id: 'ussd', label: 'USSD', description: 'Placeholder for a future provider', icon: Smartphone, disabled: true },
]

/**
 * Payment is simulated: no card details are requested, nothing is charged,
 * and no payment provider is contacted.
 */
export function PaymentStep({
  total,
  onBack,
  onPay,
}: {
  total: number
  onBack: () => void
  onPay: (method: PaymentMethod) => Promise<void>
}) {
  const method = useCheckout((s) => s.paymentMethod)
  const setMethod = useCheckout((s) => s.setPaymentMethod)
  const [processing, setProcessing] = useState(false)

  const pay = async () => {
    setProcessing(true)
    try {
      await onPay(method)
    } finally {
      setProcessing(false)
    }
  }

  return (
    <div className="space-y-8">
      <section aria-labelledby="method-heading">
        <h2 id="method-heading" className="text-xl font-bold">
          Payment method
        </h2>
        <DemoNotice className="mt-4">
          Online payment isn’t connected yet. Your booking is saved and your places are reserved, but no card
          details are collected and no money moves.
        </DemoNotice>

        <div role="radiogroup" aria-labelledby="method-heading" className="mt-6 grid gap-3 sm:grid-cols-3">
          {methods.map(({ id, label, description, icon: Icon, disabled }) => {
            const selected = id === method
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={selected}
                aria-disabled={disabled || undefined}
                disabled={disabled}
                onClick={() => !disabled && setMethod(id as PaymentMethod)}
                className={cn(
                  'pressable relative flex flex-col items-start gap-3 rounded-[1.25rem] p-5 text-left ring-1 ring-inset',
                  selected ? 'bg-lavender ring-2 ring-brand' : 'bg-white ring-line hover:ring-brand/40',
                  disabled && 'cursor-not-allowed opacity-55 hover:ring-line',
                )}
              >
                <Icon className={cn('size-6', selected ? 'text-brand' : 'text-muted')} aria-hidden />
                <span>
                  <span className="block text-base font-semibold text-ink-heading">{label}</span>
                  <span className="mt-0.5 block text-sm text-muted">{description}</span>
                </span>
                {disabled && (
                  <span className="absolute right-4 top-4 rounded-full bg-lavender px-2 py-0.5 text-[0.75rem] font-semibold text-muted">
                    Soon
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </section>

      <section aria-live="polite" className="rounded-[1.25rem] bg-lavender-card p-6">
        {method === 'card' ? (
          <div className="flex items-start gap-3">
            <Lock className="mt-0.5 size-5 shrink-0 text-brand" aria-hidden />
            <div>
              <h3 className="text-base font-semibold">Card payment</h3>
              <p className="mt-1 text-base leading-relaxed text-ink">
                A secure payment provider’s form will appear here once one is connected. For now, placing the
                booking reserves your places and the order is marked as awaiting payment.
              </p>
            </div>
          </div>
        ) : (
          <div>
            <h3 className="text-base font-semibold">Simulated bank transfer</h3>
            <p className="mt-1 text-base leading-relaxed text-ink">
              Your booking would be reserved while the transfer is awaited. These details are placeholders: do
              not send money to them.
            </p>
            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
              {[
                ['Bank', 'Demo Bank'],
                ['Account name', 'Course Pay (Demo)'],
                ['Account number', '00 0000 0000'],
              ].map(([k, v]) => (
                <div key={k} className="rounded-xl bg-white px-4 py-3">
                  <dt className="text-muted">{k}</dt>
                  <dd className="tabular mt-0.5 font-semibold text-ink-heading">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </section>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <Button variant="secondary" size="lg" onClick={onBack} disabled={processing} iconLeft={<ArrowLeft className="size-4" aria-hidden />}>
          Back
        </Button>
        <Button size="lg" onClick={pay} loading={processing}>
          {processing
            ? 'Placing your booking'
            : `Place booking · ${formatNaira(total)}`}
        </Button>
      </div>
    </div>
  )
}
