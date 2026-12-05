import { CalendarCheck2, Compass, Wallet } from 'lucide-react'
import { RevealGroup, RevealItem } from '@/components/motion/Reveal'

const benefits = [
  {
    icon: Compass,
    title: 'Curated Learning Experiences',
    text: 'Classes chosen for real interests, from code to canvas.',
  },
  {
    icon: CalendarCheck2,
    title: 'Simple Online Booking',
    text: 'Pick a class and a session in a few taps.',
  },
  {
    icon: Wallet,
    title: 'Convenient Payments',
    text: 'One checkout for every class in your cart.',
  },
]

export function TrustStrip() {
  return (
    <section aria-labelledby="trust-title" className="container-page">
      <h2 id="trust-title" className="sr-only">
        What Course Pay offers
      </h2>
      <RevealGroup
        as="ul"
        className="grid gap-6 rounded-[1.5rem] bg-lavender px-6 py-7 sm:grid-cols-3 sm:gap-8 sm:px-8 lg:px-10 lg:py-8"
        amount={0.4}
      >
        {benefits.map(({ icon: Icon, title, text }) => (
          <RevealItem as="li" key={title} className="flex items-start gap-4">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white text-brand">
              <Icon className="size-5" strokeWidth={1.9} aria-hidden />
            </span>
            <div>
              <h3 className="text-base font-semibold leading-snug">{title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted">{text}</p>
            </div>
          </RevealItem>
        ))}
      </RevealGroup>
    </section>
  )
}
