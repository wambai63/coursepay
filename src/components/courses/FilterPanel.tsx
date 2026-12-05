import { useId, useMemo } from 'react'
import { Checkbox } from '@/components/ui/Field'
import { ageBands, type ClassFilters } from '@/lib/classes'
import { formatNaira } from '@/lib/currency'
import { cn } from '@/lib/cn'
import { useCatalogue } from '@/store/catalogue'

const PRICE_STEP = 1000

/** Price range and duration options, worked out from the loaded catalogue */
function useFilterOptions() {
  const classes = useCatalogue((s) => s.classes)
  return useMemo(() => {
    const prices = classes.map((c) => c.price)
    const min = prices.length ? Math.floor(Math.min(...prices) / PRICE_STEP) * PRICE_STEP : 0
    const max = prices.length ? Math.ceil(Math.max(...prices) / PRICE_STEP) * PRICE_STEP : PRICE_STEP
    const durations = [...new Set(classes.map((c) => c.durationWeeks))].sort((a, b) => a - b)
    return { min, max: Math.max(max, min + PRICE_STEP), durations }
  }, [classes])
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="border-0 p-0">
      <legend className="mb-3 text-sm font-semibold text-ink-heading">{title}</legend>
      {children}
    </fieldset>
  )
}

export function PriceFilter({
  value,
  onChange,
  min: PRICE_MIN,
  max: PRICE_MAX,
}: {
  value: number | null
  onChange: (v: number | null) => void
  min: number
  max: number
}) {
  const id = useId()
  const current = Math.min(value ?? PRICE_MAX, PRICE_MAX)
  const pct = ((current - PRICE_MIN) / (PRICE_MAX - PRICE_MIN)) * 100
  return (
    <div>
      <div className="mb-3 flex items-baseline justify-between">
        <label htmlFor={id} className="text-sm font-semibold text-ink-heading">
          Price
        </label>
        <output htmlFor={id} className="tabular text-sm text-ink">
          {value === null ? 'Any price' : `Up to ${formatNaira(current)}`}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={PRICE_MIN}
        max={PRICE_MAX}
        step={PRICE_STEP}
        value={current}
        onChange={(e) => {
          const v = Number(e.target.value)
          onChange(v >= PRICE_MAX ? null : v)
        }}
        aria-valuetext={value === null ? 'Any price' : `Up to ${formatNaira(current)}`}
        className="h-2 w-full cursor-pointer appearance-none rounded-full accent-brand"
        style={{ background: `linear-gradient(to right, var(--color-brand) ${pct}%, var(--color-lavender-strong) ${pct}%)` }}
      />
      <div className="tabular mt-2 flex justify-between text-[0.8125rem] text-muted">
        <span>{formatNaira(PRICE_MIN)}</span>
        <span>{formatNaira(PRICE_MAX)}</span>
      </div>
    </div>
  )
}

/** Age, price, duration and availability. Used in the sidebar and the mobile sheet. */
export function FilterPanel({
  filters,
  update,
}: {
  filters: ClassFilters
  update: (patch: Partial<ClassFilters>) => void
}) {
  const { min, max, durations } = useFilterOptions()
  return (
    <div className="space-y-8">
      <Group title="Child’s age">
        <div className="grid grid-cols-2 gap-2">
          {ageBands.map((b) => {
            const active = filters.age === b.id
            return (
              <button
                key={b.id}
                type="button"
                aria-pressed={active}
                onClick={() => update({ age: b.id })}
                className={cn(
                  'pressable h-10 rounded-xl text-sm font-semibold',
                  active ? 'bg-brand text-white' : 'bg-white text-ink-heading ring-1 ring-inset ring-line hover:ring-brand/40',
                )}
              >
                {b.id === 'all' ? b.label : `${b.label} yrs`}
              </button>
            )
          })}
        </div>
      </Group>

      <PriceFilter min={min} max={max} value={filters.maxPrice} onChange={(maxPrice) => update({ maxPrice })} />

      <Group title="Duration">
        <div className="space-y-3">
          {durations.map((weeks) => (
            <Checkbox
              key={weeks}
              label={`${weeks} weeks`}
              checked={filters.durations.includes(weeks)}
              onChange={(e) =>
                update({
                  durations: e.target.checked
                    ? [...filters.durations, weeks]
                    : filters.durations.filter((d) => d !== weeks),
                })
              }
            />
          ))}
        </div>
      </Group>

      <Group title="Availability">
        <div className="space-y-3">
          <Checkbox
            label="Sessions open for booking"
            description="Hide classes whose dates are still to be confirmed"
            checked={filters.openOnly}
            onChange={(e) => update({ openOnly: e.target.checked })}
          />
        </div>
        <div className="mt-5 grid grid-cols-3 gap-1 rounded-xl bg-lavender p-1" role="group" aria-label="Delivery">
          {(['any', 'In-person', 'Online'] as const).map((m) => {
            const active = filters.mode === m
            return (
              <button
                key={m}
                type="button"
                aria-pressed={active}
                onClick={() => update({ mode: m })}
                className={cn(
                  'pressable h-9 rounded-lg text-[0.8125rem] font-semibold',
                  active ? 'bg-white text-ink-heading shadow-[0_1px_2px_rgb(33_16_68/0.08)]' : 'text-muted hover:text-ink-heading',
                )}
              >
                {m === 'any' ? 'Any' : m}
              </button>
            )
          })}
        </div>
      </Group>
    </div>
  )
}
