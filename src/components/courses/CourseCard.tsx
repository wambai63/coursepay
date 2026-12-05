import { Link } from 'react-router'
import { Clock, GraduationCap, Plus, UserCheck, Users } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { useAddToCart } from '@/hooks/useAddToCart'
import { formatAgeRange, formatEnrolled, formatNaira } from '@/lib/currency'
import type { CourseClass } from '@/types'

/**
 * The whole card opens the class (stretched title link); the Add button sits
 * above that link so both targets stay keyboard- and touch-accessible.
 */
export function CourseCard({ course }: { course: CourseClass }) {
  const addToCart = useAddToCart()
  const detailsHref = `/classes/${course.id}`

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-card bg-lavender-card transition-[box-shadow,transform,background-color] duration-300 ease-[var(--ease-out)] hover:-translate-y-0.5 hover:bg-white hover:shadow-lift">
      <div className="relative aspect-[4/3] overflow-hidden bg-lavender">
        <img
          src={course.image}
          alt={course.imageAlt}
          width={960}
          height={720}
          loading="lazy"
          decoding="async"
          className="size-full object-cover transition-transform duration-700 ease-[var(--ease-out)] [@media(hover:hover)]:group-hover:scale-[1.04]"
        />
        <Badge tone="onImage" className="absolute left-3 top-3">
          {course.category}
        </Badge>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-lg font-semibold leading-snug">
          <Link
            to={detailsHref}
            className="outline-none after:absolute after:inset-0 after:content-[''] focus-visible:after:rounded-card focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-brand"
          >
            {course.title}
          </Link>
        </h3>
        <p className="mt-1.5 line-clamp-2 text-base leading-relaxed text-muted">{course.description}</p>

        <p className="mt-3 flex items-center gap-1.5 text-sm text-ink">
          <GraduationCap className="size-4 shrink-0 text-brand" aria-hidden />
          <span className="truncate">
            <span className="sr-only">Lecturer: </span>
            {course.instructor.name}
          </span>
        </p>

        <dl className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink">
          <div className="flex items-center gap-1.5">
            <dt className="sr-only">Age range</dt>
            <Users className="size-4 text-brand" aria-hidden />
            <dd>{formatAgeRange(course.minAge, course.maxAge)}</dd>
          </div>
          <div className="flex items-center gap-1.5">
            <dt className="sr-only">Duration</dt>
            <Clock className="size-4 text-brand" aria-hidden />
            <dd>{course.duration}</dd>
          </div>
          {course.enrolledCount !== undefined && (
            <div className="flex items-center gap-1.5">
              <dt className="sr-only">Enrolment</dt>
              <UserCheck className="size-4 text-brand" aria-hidden />
              <dd className="tabular">{formatEnrolled(course.enrolledCount)}</dd>
            </div>
          )}
        </dl>

        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <p className="tabular text-lg font-bold text-ink-heading">
            <span className="sr-only">Price </span>
            {formatNaira(course.price)}
          </p>
          <button
            type="button"
            onClick={() => addToCart(course)}
            className="pressable relative z-10 inline-flex h-9 items-center gap-1.5 rounded-full bg-brand pl-3 pr-4 text-sm font-semibold text-white hover:bg-brand-deep"
            aria-label={`Add ${course.title} to cart`}
          >
            <Plus className="size-4" aria-hidden />
            Add to Cart
          </button>
        </div>
      </div>
    </article>
  )
}
