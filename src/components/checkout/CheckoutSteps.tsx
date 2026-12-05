import { Check } from 'lucide-react'
import { cn } from '@/lib/cn'
import type { CheckoutStep } from '@/store/checkout'

export const checkoutSteps: { id: CheckoutStep; label: string; short: string }[] = [
  { id: 'review', label: 'Cart Review', short: 'Review' },
  { id: 'details', label: 'Parent/Guardian Details', short: 'Details' },
  { id: 'payment', label: 'Payment', short: 'Payment' },
  { id: 'confirmation', label: 'Confirmation', short: 'Done' },
]

/** Progress indicator. Completed steps can be revisited; later steps cannot be skipped to. */
export function CheckoutSteps({ current, onSelect }: { current: CheckoutStep; onSelect: (s: CheckoutStep) => void }) {
  const currentIndex = checkoutSteps.findIndex((s) => s.id === current)

  return (
    <nav aria-label="Checkout progress">
      <ol className="flex items-start">
        {checkoutSteps.map((step, i) => {
          const done = i < currentIndex
          const active = i === currentIndex
          const canGoBack = done && current !== 'confirmation'
          const marker = (
            <span
              className={cn(
                'relative z-10 flex size-9 items-center justify-center rounded-full text-sm font-bold transition-colors duration-300',
                done && 'bg-brand text-white',
                active && 'bg-brand text-white ring-4 ring-lavender-strong',
                !done && !active && 'bg-white text-muted ring-1 ring-inset ring-line',
              )}
            >
              {done ? <Check className="size-4" strokeWidth={3} aria-hidden /> : <span className="tabular">{i + 1}</span>}
            </span>
          )
          return (
            <li key={step.id} className="relative flex flex-1 flex-col items-center text-center">
              {i > 0 && (
                <span
                  aria-hidden
                  className={cn(
                    'absolute right-1/2 top-[1.0625rem] h-0.5 w-full -translate-y-1/2 transition-colors duration-500',
                    i <= currentIndex ? 'bg-brand' : 'bg-line',
                  )}
                />
              )}
              {canGoBack ? (
                <button
                  type="button"
                  onClick={() => onSelect(step.id)}
                  className="pressable flex flex-col items-center rounded-full"
                  aria-label={`Back to ${step.label}`}
                >
                  {marker}
                </button>
              ) : (
                marker
              )}
              <span
                className={cn('mt-2.5 text-[0.8125rem] font-semibold sm:text-sm', active ? 'text-ink-heading' : 'text-muted')}
                aria-current={active ? 'step' : undefined}
              >
                <span className="sm:hidden">{step.short}</span>
                <span className="max-sm:hidden">{step.label}</span>
              </span>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
