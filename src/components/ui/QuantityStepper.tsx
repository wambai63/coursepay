import { Minus, Plus } from 'lucide-react'

/** Seat counter. The value is announced; buttons disable at the limits. */
export function QuantityStepper({
  value,
  min = 1,
  max,
  onChange,
  label,
  size = 'md',
}: {
  value: number
  min?: number
  max: number
  onChange: (v: number) => void
  label: string
  size?: 'sm' | 'md'
}) {
  const btn =
    size === 'sm'
      ? 'size-8 [&>svg]:size-3.5'
      : 'size-10 [&>svg]:size-4'
  return (
    <div role="group" aria-label={label} className="inline-flex items-center gap-1 rounded-full bg-white p-1 ring-1 ring-inset ring-line">
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        disabled={value <= min}
        className={`pressable flex items-center justify-center rounded-full text-ink-heading hover:bg-lavender disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent ${btn}`}
        aria-label="Remove a seat"
      >
        <Minus aria-hidden />
      </button>
      <output aria-live="polite" className="tabular min-w-7 text-center text-base font-semibold text-ink-heading">
        {value}
      </output>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        className={`pressable flex items-center justify-center rounded-full text-ink-heading hover:bg-lavender disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent ${btn}`}
        aria-label="Add a seat"
      >
        <Plus aria-hidden />
      </button>
    </div>
  )
}
