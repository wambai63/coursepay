import { categoryFilters } from '@/data/categories'
import { cn } from '@/lib/cn'
import type { ClassCategory } from '@/types'

/**
 * Chip row. "All" clears the selection; other chips toggle, so a parent can
 * look at Languages and Communication together.
 */
export function CategoryFilters({
  selected,
  onChange,
}: {
  selected: ClassCategory[]
  onChange: (next: ClassCategory[]) => void
}) {
  const chip = (active: boolean) =>
    cn(
      'pressable h-10 shrink-0 rounded-full px-4 text-sm font-semibold',
      active ? 'bg-brand text-white' : 'bg-white text-ink-heading ring-1 ring-inset ring-line hover:ring-brand/40 hover:text-brand',
    )

  return (
    <div
      role="group"
      aria-label="Filter by category"
      className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden"
    >
      <button type="button" aria-pressed={selected.length === 0} onClick={() => onChange([])} className={chip(selected.length === 0)}>
        All
      </button>
      {categoryFilters.map((cat) => {
        const active = selected.includes(cat)
        return (
          <button
            key={cat}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(active ? selected.filter((c) => c !== cat) : [...selected, cat])}
            className={chip(active)}
          >
            {cat}
          </button>
        )
      })}
    </div>
  )
}
