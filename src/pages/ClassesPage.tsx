import { useCallback, useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { SearchX, SlidersHorizontal } from 'lucide-react'
import { CourseCard } from '@/components/courses/CourseCard'
import { CategoryFilters } from '@/components/courses/CategoryFilters'
import { FilterPanel } from '@/components/courses/FilterPanel'
import { SearchBar } from '@/components/courses/SearchBar'
import { SortDropdown } from '@/components/courses/SortDropdown'
import { EASE_OUT } from '@/components/motion/Reveal'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { PageHeader } from '@/components/ui/PageHeader'
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States'
import { isCatalogueLoading, useCatalogue } from '@/store/catalogue'
import { useClassFilters } from '@/hooks/useClassFilters'
import { filterAndSortClasses } from '@/lib/classes'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

const PAGE_SIZE = 9

export default function ClassesPage() {
  useDocumentTitle('Explore Classes')
  const { filters, update, reset, panelCount, anyActive } = useClassFilters()
  const [sheetOpen, setSheetOpen] = useState(false)
  const [visible, setVisible] = useState(PAGE_SIZE)

  const classes = useCatalogue((s) => s.classes)
  const loading = useCatalogue(isCatalogueLoading)
  const failed = useCatalogue((s) => s.status === 'error')
  const results = useMemo(() => filterAndSortClasses(classes, filters), [classes, filters])

  // Start from the first page whenever the result set changes
  useEffect(() => setVisible(PAGE_SIZE), [filters])

  const onSearch = useCallback((q: string) => update({ q }), [update])
  const shown = results.slice(0, visible)

  return (
    <>
      <PageHeader
        title="Find the Perfect Class"
        description="Explore activities that inspire curiosity, build confidence, and develop new skills."
      >
        <div className="mt-8 max-w-2xl">
          <SearchBar value={filters.q} onChange={onSearch} />
        </div>
      </PageHeader>

      <div className="container-page pb-24 pt-8 lg:pt-10">
        <CategoryFilters selected={filters.categories} onChange={(categories) => update({ categories })} />

        <div className="mt-8 grid gap-10 lg:grid-cols-[16rem_1fr] xl:gap-12">
          <aside aria-label="Filters" className="hidden lg:block">
            <div className="sticky top-28 rounded-[1.25rem] bg-lavender-card p-6">
              <div className="mb-6 flex items-center justify-between">
                <h2 className="text-lg font-bold">Filters</h2>
                {anyActive && (
                  <button type="button" onClick={reset} className="text-sm font-semibold text-brand underline-offset-4 hover:underline">
                    Clear all
                  </button>
                )}
              </div>
              <FilterPanel filters={filters} update={update} />
            </div>
          </aside>

          <section aria-labelledby="results-title" className="min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id="results-title" className="tabular text-base font-semibold text-ink-heading" aria-live="polite">
                {loading || failed ? 'Classes' : `${results.length} ${results.length === 1 ? 'class' : 'classes'}`}
                {filters.q.trim() && <span className="font-normal text-muted"> for “{filters.q.trim()}”</span>}
              </h2>
              <div className="flex w-full items-center gap-2 sm:w-auto">
                <Button
                  variant="secondary"
                  className="lg:hidden max-sm:flex-1"
                  onClick={() => setSheetOpen(true)}
                  iconLeft={<SlidersHorizontal className="size-4" aria-hidden />}
                  aria-haspopup="dialog"
                >
                  Filters
                  {panelCount > 0 && (
                    <span className="tabular ml-0.5 flex size-5 items-center justify-center rounded-full bg-brand text-[0.75rem] text-white">
                      {panelCount}
                    </span>
                  )}
                </Button>
                <SortDropdown value={filters.sort} onChange={(sort) => update({ sort })} />
              </div>
            </div>

            {loading ? (
              <LoadingState label="Loading classes" className="mt-8" />
            ) : failed ? (
              <div className="mt-8">
                <ErrorState
                  title="Classes couldn’t load"
                  description="We couldn’t reach the Course Pay server. Please try again in a moment."
                  action={<Button onClick={() => void useCatalogue.getState().load()}>Try again</Button>}
                />
              </div>
            ) : results.length === 0 ? (
              <EmptyState
                className="mt-8"
                icon={<SearchX aria-hidden />}
                title="No classes match those filters"
                description="Try a different search, choose another age group or widen the price range."
                action={<Button onClick={reset}>Clear all filters</Button>}
              />
            ) : (
              <>
                <ul className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3 lg:gap-6">
                  <AnimatePresence mode="popLayout" initial={false}>
                    {shown.map((course) => (
                      <motion.li
                        key={course.id}
                        layout
                        initial={{ opacity: 0, scale: 0.97 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.12 } }}
                        transition={{ duration: 0.3, ease: EASE_OUT }}
                      >
                        <CourseCard course={course} />
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>

                {results.length > visible && (
                  <div className="mt-10 flex flex-col items-center gap-3">
                    <p className="tabular text-sm text-muted">
                      Showing {shown.length} of {results.length}
                    </p>
                    <Button variant="secondary" onClick={() => setVisible((v) => v + PAGE_SIZE)}>
                      Load more classes
                    </Button>
                  </div>
                )}
              </>
            )}
          </section>
        </div>
      </div>

      <Modal
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title="Filters"
        variant="sheet"
        footer={
          <>
            <Button variant="secondary" className="flex-1" onClick={reset} disabled={!anyActive}>
              Clear all
            </Button>
            <Button className="flex-1" onClick={() => setSheetOpen(false)}>
              Show {results.length} {results.length === 1 ? 'class' : 'classes'}
            </Button>
          </>
        }
      >
        <FilterPanel filters={filters} update={update} />
      </Modal>
    </>
  )
}
