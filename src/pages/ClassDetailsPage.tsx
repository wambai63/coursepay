import { Link, useParams } from 'react-router'
import { motion } from 'framer-motion'
import { ArrowLeft, CheckCircle2, Clock, MapPin, Monitor, PackageOpen, UserRound, Users } from 'lucide-react'
import { BookingPanel } from '@/components/courses/BookingPanel'
import { CourseCard } from '@/components/courses/CourseCard'
import { EASE_OUT, RevealGroup, RevealItem } from '@/components/motion/Reveal'
import { Badge } from '@/components/ui/Badge'
import { Button, ButtonLink } from '@/components/ui/Button'
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States'
import { isCatalogueLoading, useCatalogue } from '@/store/catalogue'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { formatAgeRange } from '@/lib/currency'

export default function ClassDetailsPage() {
  const { id = '' } = useParams()
  const classes = useCatalogue((s) => s.classes)
  const loading = useCatalogue(isCatalogueLoading)
  const failed = useCatalogue((s) => s.status === 'error')
  const course = classes.find((c) => c.id === id || c.slug === id)
  useDocumentTitle(course?.title ?? (loading ? 'Class' : 'Class not found'))

  if (!course && loading) return <LoadingState label="Loading class" />

  if (!course && failed) {
    return (
      <div className="container-page py-20">
        <ErrorState
          title="This class couldn’t load"
          description="We couldn’t reach the Course Pay server. Please try again in a moment."
          action={<Button onClick={() => void useCatalogue.getState().load()}>Try again</Button>}
        />
      </div>
    )
  }

  if (!course) {
    return (
      <div className="container-page py-20">
        <EmptyState
          icon={<PackageOpen aria-hidden />}
          title="We couldn’t find that class"
          description="It may have been removed, or the link is incomplete."
          action={<ButtonLink to="/classes">Browse all classes</ButtonLink>}
        />
      </div>
    )
  }

  const related = [
    ...classes.filter((c) => c.id !== course.id && c.category === course.category),
    ...classes.filter((c) => c.id !== course.id && c.category !== course.category && c.featured),
  ].slice(0, 3)

  const facts = [
    { icon: Users, label: 'Ages', value: formatAgeRange(course.minAge, course.maxAge).replace('Ages ', '') },
    { icon: Clock, label: 'Duration', value: course.duration },
    {
      icon: course.deliveryMode === 'Online' ? Monitor : MapPin,
      label: course.deliveryMode === 'Online' ? 'Delivery' : 'Location',
      value: course.deliveryMode === 'Online' ? 'Live online' : course.location ?? 'In-person',
    },
  ]

  return (
    <article>
      <div className="container-page pt-6 sm:pt-8">
        <Link
          to="/classes"
          className="group inline-flex items-center gap-1.5 text-sm font-semibold text-brand underline-offset-4 hover:underline"
        >
          <ArrowLeft className="size-4 transition-transform duration-200 group-hover:-translate-x-0.5" aria-hidden />
          All classes
        </Link>
      </div>

      <div className="container-page grid gap-10 pb-20 pt-6 lg:grid-cols-[1fr_24rem] lg:gap-14 xl:grid-cols-[1fr_26rem]">
        <div className="min-w-0">
          <motion.figure
            className="overflow-hidden rounded-media bg-lavender"
            initial={{ opacity: 0, clipPath: 'inset(4% 4% 4% 4% round 24px)' }}
            animate={{ opacity: 1, clipPath: 'inset(0% 0% 0% 0% round 24px)' }}
            transition={{ duration: 0.7, ease: EASE_OUT }}
          >
            <img
              src={course.image}
              alt={course.imageAlt}
              width={960}
              height={640}
              fetchPriority="high"
              className="aspect-[16/10] w-full object-cover"
            />
          </motion.figure>

          <header className="mt-8">
            <Badge>{course.category}</Badge>
            <h1 className="mt-4 text-display font-bold">{course.title}</h1>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink">{course.description}</p>
          </header>

          <dl className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {facts.map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-start gap-3 rounded-xl bg-lavender-card p-4 last:max-sm:col-span-2">
                <Icon className="mt-0.5 size-5 shrink-0 text-brand" aria-hidden />
                <div>
                  <dt className="text-[0.8125rem] text-muted">{label}</dt>
                  <dd className="text-base font-semibold text-ink-heading">{value}</dd>
                </div>
              </div>
            ))}
          </dl>

          {/* On phones the booking controls sit here, right after the essentials */}
          <div id="book" className="mt-8 lg:hidden">
            <BookingPanel key={course.id} course={course} />
          </div>

          <RevealGroup className="mt-12 space-y-12">
            <RevealItem as="div">
              <section aria-labelledby="about-class">
                <h2 id="about-class" className="text-2xl font-bold tracking-[-0.02em]">
                  About this class
                </h2>
                <p className="mt-4 max-w-[65ch] text-base leading-relaxed text-ink sm:text-lg">{course.fullDescription}</p>
              </section>
            </RevealItem>

            <RevealItem as="div">
              <section aria-labelledby="outcomes" className="grid gap-8 md:grid-cols-2">
                <div>
                  <h2 id="outcomes" className="text-2xl font-bold tracking-[-0.02em]">
                    What they’ll learn
                  </h2>
                  <ul className="mt-5 space-y-3">
                    {course.learningOutcomes.map((o) => (
                      <li key={o} className="flex items-start gap-3 text-base leading-relaxed text-ink">
                        <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-success" aria-hidden />
                        {o}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h2 className="text-2xl font-bold tracking-[-0.02em]">What they’ll need</h2>
                  <ul className="mt-5 space-y-3">
                    {course.requirements.map((r) => (
                      <li key={r} className="flex items-start gap-3 text-base leading-relaxed text-ink">
                        <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-accent" aria-hidden />
                        {r}
                      </li>
                    ))}
                  </ul>
                </div>
              </section>
            </RevealItem>

            <RevealItem as="div">
              <section aria-labelledby="schedule" className="grid gap-4 md:grid-cols-2">
                <h2 id="schedule" className="sr-only">
                  Instructor and schedule
                </h2>
                <div className="rounded-[1.25rem] bg-lavender-card p-6">
                  <h3 className="text-sm font-semibold text-muted">Instructor</h3>
                  {course.instructor ? (
                    <div className="mt-3 flex items-center gap-3">
                      <span className="flex size-12 items-center justify-center rounded-full bg-brand text-base font-bold text-white" aria-hidden>
                        {course.instructor.name
                          .split(' ')
                          .map((p) => p[0])
                          .slice(-2)
                          .join('')}
                      </span>
                      <div>
                        <p className="text-base font-semibold text-ink-heading">{course.instructor.name}</p>
                        <p className="text-sm text-muted">{course.instructor.role}</p>
                      </div>
                    </div>
                  ) : (
                    <p className="mt-3 flex items-center gap-2 text-base text-ink">
                      <UserRound className="size-5 text-brand" aria-hidden />
                      Instructor to be announced
                    </p>
                  )}
                </div>
                <div className="rounded-[1.25rem] bg-lavender-card p-6">
                  <h3 className="text-sm font-semibold text-muted">Schedule</h3>
                  {course.sessions.length ? (
                    <ul className="mt-3 space-y-1.5">
                      {course.sessions.map((s) => (
                        <li key={s.id} className="text-base text-ink-heading">
                          {s.label}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-3 text-base text-ink">Dates to be confirmed</p>
                  )}
                  <p className="mt-3 text-sm text-muted">
                    {course.deliveryMode === 'Online' ? 'Live online sessions' : `In person · ${course.location}`}
                  </p>
                </div>
              </section>
            </RevealItem>
          </RevealGroup>
        </div>

        <aside aria-label="Book this class" className="hidden lg:block">
          <div className="sticky top-28">
            <BookingPanel key={course.id} course={course} />
            <p className="mt-4 text-center text-[0.8125rem] text-muted">
              Demonstration class. Details and prices are samples.
            </p>
          </div>
        </aside>
      </div>

      {related.length > 0 && (
        <section aria-labelledby="related" className="bg-lavender py-20">
          <div className="container-page">
            <div className="flex items-end justify-between gap-6">
              <h2 id="related" className="text-display font-bold">
                You might also like
              </h2>
              <Link to="/classes" className="shrink-0 font-semibold text-brand underline-offset-4 hover:underline max-sm:hidden">
                View all classes
              </Link>
            </div>
            <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
              {related.map((c) => (
                <li key={c.id}>
                  <CourseCard course={c} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </article>
  )
}
