import { create } from 'zustand'
import { api } from '@/lib/api'
import type { CourseClass } from '@/types'

type Status = 'idle' | 'loading' | 'ready' | 'error'

type CatalogueState = {
  classes: CourseClass[]
  status: Status
  /** Fetch the catalogue; repeat calls while loading share one request */
  load: () => Promise<void>
}

let inflight: Promise<void> | null = null

/** The class catalogue, loaded from GET /api/classes once per visit */
export const useCatalogue = create<CatalogueState>()((set, get) => ({
  classes: [],
  status: 'idle',
  load: () => {
    if (inflight) return inflight
    if (get().status !== 'ready') set({ status: 'loading' })
    inflight = api<CourseClass[]>('/classes')
      .then((classes) => set({ classes, status: 'ready' }))
      .catch(() => {
        // Keep showing what we had if a refresh fails
        if (get().status !== 'ready') set({ status: 'error' })
      })
      .finally(() => {
        inflight = null
      })
    return inflight
  },
}))

export const getClassById = (id: string) => useCatalogue.getState().classes.find((c) => c.id === id)

/** True until the first load has finished (successfully or not) */
export const isCatalogueLoading = (s: { status: Status }) => s.status === 'idle' || s.status === 'loading'
