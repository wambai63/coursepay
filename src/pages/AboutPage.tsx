import { ArrowRight, Compass, HeartHandshake, Sparkles } from 'lucide-react'
import { RevealGroup, RevealItem } from '@/components/motion/Reveal'
import { ButtonLink } from '@/components/ui/Button'
import { classImages, sceneImages } from '@/data/images'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

const principles = [
  {
    icon: Compass,
    title: 'Discovery should be easy',
    text: 'Parents shouldn’t need five group chats to find a good class. Every option, with its ages, schedule and price, belongs in one place.',
  },
  {
    icon: HeartHandshake,
    title: 'Booking should feel trustworthy',
    text: 'Clear details before you pay, one checkout for everything, and a record of every booking afterwards.',
  },
  {
    icon: Sparkles,
    title: 'Curiosity deserves room',
    text: 'After-school hours are where many children find what they love. We want more of them to get the chance.',
  },
]

export default function AboutPage() {
  useDocumentTitle('About')
  return (
    <>
      <section aria-labelledby="about-title" className="container-page grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-2 lg:gap-20">
        <RevealGroup>
          <RevealItem as="h1" className="text-hero font-bold">
            <span id="about-title">Room to learn, grow and thrive</span>
          </RevealItem>
          <RevealItem as="p" className="mt-6 max-w-xl text-lg leading-relaxed text-ink sm:text-xl">
            Course Pay helps parents and students discover convenient opportunities for learning, creativity and
            personal development, and book them without the back-and-forth.
          </RevealItem>
        </RevealGroup>
        <RevealGroup>
          <RevealItem as="figure" className="overflow-hidden rounded-media bg-lavender">
            <img
              src={sceneImages.ctaStudents}
              alt="Schoolgirls in purple uniforms reading together"
              width={1280}
              height={853}
              fetchPriority="high"
              className="aspect-[4/3] w-full object-cover"
            />
          </RevealItem>
        </RevealGroup>
      </section>

      <section aria-labelledby="principles-title" className="section bg-lavender">
        <div className="container-page">
          <h2 id="principles-title" className="max-w-2xl text-display font-bold">
            What we believe
          </h2>
          <RevealGroup as="ul" className="mt-12 grid gap-10 md:grid-cols-3">
            {principles.map(({ icon: Icon, title, text }) => (
              <RevealItem as="li" key={title}>
                <Icon className="size-7 text-brand" strokeWidth={1.8} aria-hidden />
                <h3 className="mt-4 text-xl font-bold">{title}</h3>
                <p className="mt-2 text-base leading-relaxed text-ink">{text}</p>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      <section aria-labelledby="mission-title" className="section">
        <div className="container-page grid items-center gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
          <div className="grid grid-cols-2 gap-4">
            <img src={classImages.piano} alt="Piano keys in warm light" width={960} height={720} loading="lazy" className="aspect-[3/4] w-full rounded-[1.25rem] object-cover" />
            <img src={classImages.creativeArts} alt="Children making paper crafts" width={960} height={720} loading="lazy" className="mt-10 aspect-[3/4] w-full rounded-[1.25rem] object-cover" />
          </div>
          <div>
            <h2 id="mission-title" className="text-display font-bold">
              One place for every after-school activity
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-ink">
              Coding on Wednesdays, football on Saturdays, piano on Sundays. Course Pay keeps the classes, the
              bookings and the payments together, so families can spend less time organising and more time
              cheering from the sidelines.
            </p>
            <p className="mt-4 text-base leading-relaxed text-muted">
              Course Pay is shown here as a product prototype. The classes, instructors and prices on this site are
              sample content.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink to="/classes" size="lg" iconRight={<ArrowRight className="size-5" aria-hidden />}>
                Explore Classes
              </ButtonLink>
              <ButtonLink to="/contact" size="lg" variant="secondary">
                Get in touch
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
