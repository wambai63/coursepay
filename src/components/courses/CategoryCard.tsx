import { Link } from 'react-router'
import { ArrowUpRight } from 'lucide-react'
import { categoryHref, countClassesIn } from '@/data/categories'
import { useCatalogue } from '@/store/catalogue'
import type { CategoryInfo } from '@/types'

/** The entire tile is the link; it opens the classes page pre-filtered. */
export function CategoryCard({ category }: { category: CategoryInfo }) {
  const classes = useCatalogue((s) => s.classes)
  const ready = useCatalogue((s) => s.status === 'ready')
  const count = countClassesIn(classes, category.filters)

  return (
    <Link
      to={categoryHref(category.filters)}
      className="group relative block aspect-[4/5] overflow-hidden rounded-card bg-brand-deep sm:aspect-[5/4] lg:aspect-[4/3]"
    >
      <img
        src={category.image}
        alt=""
        width={960}
        height={720}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 size-full object-cover transition-transform duration-700 ease-[var(--ease-out)] [@media(hover:hover)]:group-hover:scale-[1.05]"
      />
      {/* Neutral scrim so the label always reads over the photograph */}
      <div
        aria-hidden
        className="absolute inset-0 bg-[linear-gradient(to_top,rgb(33_16_68/0.82)_0%,rgb(33_16_68/0.35)_45%,transparent_75%)]"
      />
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 sm:p-5">
        <div className="min-w-0">
          <h3 className="text-base font-semibold leading-tight text-white sm:text-lg">{category.title}</h3>
          <p className="tabular mt-1 text-sm text-white/85">
            {ready ? (
              <>
                {count} {count === 1 ? 'class' : 'classes'}
                <span className="max-lg:hidden"> · {category.blurb}</span>
              </>
            ) : (
              category.blurb
            )}
          </p>
        </div>
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white text-brand max-sm:hidden transition-[background-color,color,transform] duration-300 ease-[var(--ease-out)] group-hover:bg-accent group-hover:text-ink-heading [@media(hover:hover)]:group-hover:rotate-45">
          <ArrowUpRight className="size-4" aria-hidden />
        </span>
      </div>
    </Link>
  )
}
