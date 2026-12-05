import { useEffect } from 'react'

const BASE = 'Course Pay'

/** Sets a descriptive tab title per page, which screen readers announce on navigation */
export function useDocumentTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} · ${BASE}` : `${BASE} — After-school classes, booked in one place`
  }, [title])
}
