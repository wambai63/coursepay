import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router'
import { categoryFilters } from '@/data/categories'
import { ageBands, sortOptions, type ClassFilters, type SortId } from '@/lib/classes'
import type { ClassCategory } from '@/types'

/**
 * Filters live in the URL so results are shareable, survive refresh, and the
 * landing page's category tiles can link straight into a filtered view.
 */
export function useClassFilters() {
  const [params, setParams] = useSearchParams()

  const filters = useMemo<ClassFilters>(() => {
    const list = (key: string) => (params.get(key) ?? '').split(',').filter(Boolean)
    const sort = params.get('sort')
    const age = params.get('age')
    const maxPrice = Number(params.get('maxPrice'))
    const mode = params.get('mode')
    return {
      q: params.get('q') ?? '',
      categories: list('category').filter((c): c is ClassCategory => categoryFilters.includes(c as ClassCategory)),
      age: ageBands.some((b) => b.id === age) ? age! : 'all',
      maxPrice: Number.isFinite(maxPrice) && maxPrice > 0 ? maxPrice : null,
      durations: list('duration').map(Number).filter((n) => Number.isFinite(n) && n > 0),
      mode: mode === 'Online' || mode === 'In-person' ? mode : 'any',
      openOnly: params.get('open') === '1',
      sort: sortOptions.some((s) => s.id === sort) ? (sort as SortId) : 'recommended',
    }
  }, [params])

  const update = useCallback(
    (patch: Partial<ClassFilters>) => {
      const next = { ...filters, ...patch }
      const p = new URLSearchParams()
      if (next.q.trim()) p.set('q', next.q)
      if (next.categories.length) p.set('category', next.categories.join(','))
      if (next.age !== 'all') p.set('age', next.age)
      if (next.maxPrice !== null) p.set('maxPrice', String(next.maxPrice))
      if (next.durations.length) p.set('duration', next.durations.join(','))
      if (next.mode !== 'any') p.set('mode', next.mode)
      if (next.openOnly) p.set('open', '1')
      if (next.sort !== 'recommended') p.set('sort', next.sort)
      setParams(p, { replace: true, preventScrollReset: true })
    },
    [filters, setParams],
  )

  const reset = useCallback(() => setParams(new URLSearchParams(), { replace: true }), [setParams])

  /** Number of active refinements in the side panel (not search, chips or sort) */
  const panelCount =
    Number(filters.age !== 'all') +
    Number(filters.maxPrice !== null) +
    filters.durations.length +
    Number(filters.mode !== 'any') +
    Number(filters.openOnly)

  const anyActive = panelCount > 0 || filters.categories.length > 0 || filters.q.trim() !== ''

  return { filters, update, reset, panelCount, anyActive }
}
