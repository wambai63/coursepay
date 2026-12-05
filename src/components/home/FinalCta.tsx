import { ArrowRight } from 'lucide-react'
import { ButtonLink } from '@/components/ui/Button'
import { RevealGroup, RevealItem } from '@/components/motion/Reveal'
import { sceneImages } from '@/data/images'

export function FinalCta() {
  return (
    <section aria-labelledby="cta-title" className="container-page pb-20 sm:pb-24 lg:pb-32">
      <div className="grid overflow-hidden rounded-[2rem] bg-lavender lg:grid-cols-[1.1fr_1fr]">
        <RevealGroup className="flex flex-col justify-center px-6 py-12 sm:px-12 sm:py-16 lg:px-16 lg:py-20">
          <RevealItem as="h2" className="text-display font-bold">
            <span id="cta-title">
              Make Room for Their Next Big Idea<span className="text-accent-text">.</span>
            </span>
          </RevealItem>
          <RevealItem as="p" className="mt-5 max-w-md text-lg leading-relaxed text-ink">
            Explore exciting classes and give your child more opportunities to discover what they love.
          </RevealItem>
          <RevealItem className="mt-9">
            <ButtonLink
              to="/classes"
              size="lg"
              className="group/btn"
              iconRight={
                <span className="-mr-3 ml-1 flex size-8 items-center justify-center rounded-full bg-accent text-ink-heading transition-transform duration-200 group-hover/btn:translate-x-0.5">
                  <ArrowRight className="size-4" aria-hidden />
                </span>
              }
            >
              Explore Classes
            </ButtonLink>
          </RevealItem>
        </RevealGroup>

        <div className="relative min-h-72 sm:min-h-96">
          <img
            src={sceneImages.ctaStudents}
            alt="Smiling schoolgirls in purple uniforms reading together in class"
            width={1280}
            height={853}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 size-full object-cover object-[30%_center]"
          />
        </div>
      </div>
    </section>
  )
}
