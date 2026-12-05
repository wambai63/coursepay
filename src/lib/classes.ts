import type { ClassCategory, CourseClass } from '@/types'

/** Age bands shared by the landing page finder and the classes filters */
export const ageBands = [
  { id: 'all', label: 'Any age', min: 0, max: 99 },
  { id: '5-8', label: '5–8', min: 5, max: 8 },
  { id: '9-12', label: '9–12', min: 9, max: 12 },
  { id: '13-18', label: '13–18', min: 13, max: 18 },
] as const

export type AgeBandId = (typeof ageBands)[number]['id']

export const getAgeBand = (id: string | null | undefined) =>
  ageBands.find((b) => b.id === id) ?? ageBands[0]

export const fitsAgeBand = (c: CourseClass, bandId: string) => {
  const b = getAgeBand(bandId)
  return c.minAge <= b.max && c.maxAge >= b.min
}

export const sortOptions = [
  { id: 'recommended', label: 'Recommended' },
  { id: 'price-asc', label: 'Price: Low to High' },
  { id: 'price-desc', label: 'Price: High to Low' },
  { id: 'newest', label: 'Newest' },
] as const

export type SortId = (typeof sortOptions)[number]['id']

export type ClassFilters = {
  q: string
  categories: ClassCategory[]
  age: string
  maxPrice: number | null
  durations: number[]
  mode: 'any' | 'Online' | 'In-person'
  openOnly: boolean
  sort: SortId
}

export function filterAndSortClasses(list: CourseClass[], f: ClassFilters) {
  const q = f.q.trim().toLowerCase()

  const filtered = list.filter((c) => {
    if (q) {
      const haystack = [c.title, c.category, c.description, c.instructor?.name ?? '']
        .join(' ')
        .toLowerCase()
      if (!q.split(/\s+/).every((word) => haystack.includes(word))) return false
    }
    if (f.categories.length && !f.categories.includes(c.category)) return false
    if (f.age !== 'all' && !fitsAgeBand(c, f.age)) return false
    if (f.maxPrice !== null && c.price > f.maxPrice) return false
    if (f.durations.length && !f.durations.includes(c.durationWeeks)) return false
    if (f.mode !== 'any' && c.deliveryMode !== f.mode) return false
    if (f.openOnly && !c.sessions.some((s) => s.spotsLeft > 0)) return false
    return true
  })

  const sorted = [...filtered]
  switch (f.sort) {
    case 'price-asc':
      sorted.sort((a, b) => a.price - b.price)
      break
    case 'price-desc':
      sorted.sort((a, b) => b.price - a.price)
      break
    case 'newest':
      sorted.sort((a, b) => b.listedAt.localeCompare(a.listedAt))
      break
    default:
      // Recommended: featured first, then classes with open sessions
      sorted.sort(
        (a, b) =>
          Number(b.featured) - Number(a.featured) ||
          Number(b.sessions.length > 0) - Number(a.sessions.length > 0),
      )
  }
  return sorted
}

/** How many seats one booking may take, given the class and the chosen session */
export function seatLimit(course: CourseClass, sessionId?: string) {
  const session = course.sessions.find((s) => s.id === sessionId)
  return Math.max(1, Math.min(course.maxSeatsPerBooking, session ? session.spotsLeft : course.maxSeatsPerBooking))
}

export const sessionLabel = (course: CourseClass, sessionId?: string) =>
  course.sessions.find((s) => s.id === sessionId)?.label ?? 'Dates to be confirmed'
