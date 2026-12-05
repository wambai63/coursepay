import { Check, Search } from 'lucide-react'
import { RevealGroup, RevealItem } from '@/components/motion/Reveal'
import { formatNaira } from '@/lib/currency'

/**
 * Each step carries a small, faithful fragment of the product it describes,
 * so the section shows the booking flow rather than three icons.
 */
function DiscoverFragment() {
  return (
    <div data-ui className="space-y-3">
      <div className="flex h-10 items-center gap-2 rounded-full bg-white px-4 text-sm text-ink ring-1 ring-line">
        <Search className="size-4 text-muted" aria-hidden />
        <span>Coding</span>
        <span className="ml-px h-4 w-px animate-pulse bg-brand" aria-hidden />
      </div>
      <div className="flex flex-wrap gap-1.5">
        {['All', 'STEM', 'Arts', 'Music'].map((chip) => (
          <span
            key={chip}
            className={
              chip === 'STEM'
                ? 'rounded-full bg-brand px-3 py-1.5 text-xs font-semibold text-white'
                : 'rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-ink-heading ring-1 ring-line'
            }
          >
            {chip}
          </span>
        ))}
      </div>
    </div>
  )
}

function BookFragment() {
  return (
    <div data-ui className="rounded-xl bg-white p-3.5 ring-1 ring-line">
      <p className="text-sm font-semibold text-ink-heading">Coding for Kids</p>
      <div className="mt-2.5 flex items-center gap-2 rounded-lg bg-lavender px-3 py-2 text-xs text-ink-heading">
        <span className="flex size-3.5 items-center justify-center rounded-full ring-[3.5px] ring-inset ring-brand" />
        Saturdays, 10:00 – 12:00
      </div>
      <div className="mt-3 flex items-center justify-between">
        <span className="tabular text-sm font-bold text-ink-heading">{formatNaira(25000)}</span>
        <span className="rounded-full bg-brand px-3 py-1.5 text-xs font-semibold text-white">Add to Cart</span>
      </div>
    </div>
  )
}

function LearnFragment() {
  return (
    <div data-ui className="rounded-xl bg-white p-3.5 ring-1 ring-line">
      <div className="flex items-center gap-2.5">
        <span className="flex size-7 items-center justify-center rounded-full bg-success/10 text-success">
          <Check className="size-4" strokeWidth={2.5} aria-hidden />
        </span>
        <div>
          <p className="text-sm font-semibold text-ink-heading">Booking confirmed</p>
          <p className="text-xs text-muted">Coding for Kids · Sat, 14 Nov</p>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between rounded-lg bg-lavender px-3 py-2 text-xs">
        <span className="text-ink-heading">Ada, age 10</span>
        <span className="font-semibold text-success">Enrolled</span>
      </div>
    </div>
  )
}

const steps = [
  {
    title: 'Discover',
    text: "Explore classes and activities that match your child's interests.",
    Fragment: DiscoverFragment,
  },
  {
    title: 'Book',
    text: 'Choose a class, review the details, and add it to your cart.',
    Fragment: BookFragment,
  },
  {
    title: 'Learn',
    text: "Complete your booking and keep track of your child's activities.",
    Fragment: LearnFragment,
  },
]

export function HowItWorks() {
  return (
    <section id="how-it-works" aria-labelledby="how-title" className="section bg-lavender">
      <div className="container-page">
        <RevealGroup as="header" className="max-w-2xl">
          <RevealItem as="h2" className="text-display font-bold">
            <span id="how-title">How Course Pay Works</span>
          </RevealItem>
          <RevealItem as="p" className="mt-4 text-lg leading-relaxed text-ink">
            From first search to first lesson, booking takes minutes, not phone calls.
          </RevealItem>
        </RevealGroup>

        <RevealGroup as="ol" className="mt-12 grid gap-5 md:grid-cols-3 lg:mt-14 lg:gap-6" amount={0.2}>
          {steps.map(({ title, text, Fragment }) => (
            <RevealItem as="li" key={title} className="flex flex-col rounded-card bg-lavender-card p-5 sm:p-6">
              <div aria-hidden className="pointer-events-none flex h-40 flex-col justify-center rounded-xl bg-lavender p-4">
                <Fragment />
              </div>
              <h3 className="mt-6 text-2xl font-bold tracking-[-0.02em]">{title}</h3>
              <p className="mt-2 leading-relaxed text-ink">{text}</p>
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  )
}
