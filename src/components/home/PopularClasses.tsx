import { useId, useMemo, useState } from 'react'
import { Link } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { CourseCard } from '@/components/courses/CourseCard'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { EASE_OUT } from '@/components/motion/Reveal'
import { ageBands, fitsAgeBand, type AgeBandId as BandId } from '@/lib/classes'
import { cn } from '@/lib/cn'
import { isCatalogueLoading, useCatalogue } from '@/store/catalogue'
import { ErrorState, LoadingState } from '@/components/ui/States'
import { Button } from '@/components/ui/Button'

const VISIBLE = 6

/**
 * The landing page's one live thing: pick your child's age and the shelf
 * re-stocks with classes that fit. Featured classes come first.
 */
export function PopularClasses() {
  const [band, setBand] = useState<BandId>('all')
  const labelId = useId()
  const classes = useCatalogue((s) => s.classes)
  const loading = useCatalogue(isCatalogueLoading)
  const failed = useCatalogue((s) => s.status === 'error')

  const { shown, total } = useMemo(() => {
    const fits = classes
      .filter((c) => fitsAgeBand(c, band))
      .sort((a, z) => Number(z.featured) - Number(a.featured))
    return { shown: fits.slice(0, VISIBLE), total: fits.length }
  }, [band, classes])

  const active = ageBands.find((x) => x.id === band)!

  return (
    <section id="popular" aria-labelledby="popular-title" className="section">
      <div className="container-page">
        <SectionHeading
          id="popular-title"
          title="Find Their Next Favourite Thing"
          description="From creative hobbies to future-ready skills, there is something for every curious mind."
          action={
            <Link
              to="/classes"
              className="group inline-flex items-center gap-2 font-semibold text-brand underline-offset-4 hover:underline"
            >
              View all classes
              <ArrowRight
                className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden
              />
            </Link>
          }
        />

        <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <span id={labelId} className="text-base font-medium text-ink-heading">
              My child is
            </span>
            <div role="radiogroup" aria-labelledby={labelId} className="flex flex-wrap gap-1.5">
              {ageBands.map((b) => {
                const selected = b.id === band
                return (
                  <button
                    key={b.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setBand(b.id)}
                    className={cn(
                      'pressable relative h-10 rounded-full px-3.5 text-sm font-semibold sm:px-4',
                      selected ? 'text-white' : 'bg-white text-ink-heading ring-1 ring-inset ring-line hover:ring-brand/40',
                    )}
                  >
                    {selected && (
                      <motion.span
                        layoutId="age-pill"
                        className="absolute inset-0 rounded-full bg-brand"
                        transition={{ type: 'spring', duration: 0.4, bounce: 0.15 }}
                        aria-hidden
                      />
                    )}
                    <span className="relative">
                      {b.label}
                      {b.id !== 'all' && <span className="max-sm:hidden"> years</span>}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
          <p className="tabular text-sm text-muted" aria-live="polite">
            {loading || failed ? null : band === 'all'
              ? `${total} classes available`
              : `${total} ${total === 1 ? 'class fits' : 'classes fit'} ages ${active.label}`}
          </p>
        </div>

        {loading && <LoadingState label="Loading classes" className="mt-8 min-h-[16rem]" />}
        {failed && (
          <div className="mt-8">
            <ErrorState
              title="Classes couldn’t load"
              description="We couldn’t reach the Course Pay server. Please try again in a moment."
              action={<Button onClick={() => void useCatalogue.getState().load()}>Try again</Button>}
            />
          </div>
        )}
        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          <AnimatePresence mode="popLayout" initial={false}>
            {shown.map((course, i) => (
              <motion.li
                key={course.id}
                layout
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.15 } }}
                transition={{ duration: 0.35, ease: EASE_OUT }}
                className={cn(i >= 4 && 'max-sm:hidden')}
              >
                <CourseCard course={course} />
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>

        {total > VISIBLE && (
          <p className="mt-8 text-center text-base text-muted">
            <Link
              to={band === 'all' ? '/classes' : `/classes?age=${band}`}
              className="font-semibold text-brand underline-offset-4 hover:underline"
            >
              See all {total} classes{band === 'all' ? '' : ` for ages ${active.label}`}
            </Link>
          </p>
        )}
      </div>
    </section>
  )
}
