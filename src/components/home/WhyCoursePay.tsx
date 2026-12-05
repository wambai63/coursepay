import { CalendarRange, CreditCard, LayoutGrid, Shapes } from 'lucide-react'
import { RevealGroup, RevealItem } from '@/components/motion/Reveal'
import { sceneImages } from '@/data/images'

const reasons = [
  {
    icon: Shapes,
    title: 'Classes for Different Interests',
    text: 'STEM, arts, sport, music, languages and life skills, side by side.',
  },
  {
    icon: CreditCard,
    title: 'Convenient Online Payments',
    text: 'Pay for several classes at once in a single, simple checkout.',
  },
  {
    icon: CalendarRange,
    title: 'Easy Booking Management',
    text: 'See sessions, seats and order history whenever you need them.',
  },
  {
    icon: LayoutGrid,
    title: 'One Place for Learning Activities',
    text: 'No more scattered flyers, chats and bank transfers to track.',
  },
]

export function WhyCoursePay() {
  return (
    <section aria-labelledby="why-title" className="section pt-0 sm:pt-0 lg:pt-0">
      <div className="container-page grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <RevealGroup className="order-2 lg:order-1" amount={0.2}>
          <RevealItem as="figure" className="overflow-hidden rounded-media bg-lavender">
            <img
              src={sceneImages.parentLaptop}
              alt="A parent and child smiling together while browsing on a laptop"
              width={1200}
              height={800}
              loading="lazy"
              decoding="async"
              className="aspect-[4/3] w-full object-cover object-[62%_center] lg:aspect-square"
            />
          </RevealItem>
        </RevealGroup>

        <div className="order-1 lg:order-2">
          <RevealGroup as="header">
            <RevealItem as="h2" className="text-display font-bold">
              <span id="why-title">Why Course Pay?</span>
            </RevealItem>
            <RevealItem as="p" className="mt-4 max-w-lg text-lg leading-relaxed text-ink">
              Finding good activities should not mean juggling five different sign-up forms. Course Pay
              keeps discovery, booking and payment together.
            </RevealItem>
          </RevealGroup>

          <RevealGroup as="ul" className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2" amount={0.2}>
            {reasons.map(({ icon: Icon, title, text }) => (
              <RevealItem as="li" key={title}>
                <Icon className="size-6 text-brand" strokeWidth={1.8} aria-hidden />
                <h3 className="mt-3 text-lg font-semibold leading-snug">{title}</h3>
                <p className="mt-1.5 leading-relaxed text-muted">{text}</p>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </div>
    </section>
  )
}
