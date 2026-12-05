import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { ButtonLink } from '@/components/ui/Button'
import { EASE_OUT } from '@/components/motion/Reveal'
import { sceneImages } from '@/data/images'

const textGroup = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
}
const textItem = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE_OUT } },
}

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden">
      <div className="container-page grid items-center gap-10 pb-16 pt-10 sm:pt-14 lg:grid-cols-[1.02fr_1fr] lg:gap-16 lg:pb-24 lg:pt-16">
        <motion.div variants={textGroup} initial="hidden" animate="show" className="max-w-xl">
          <motion.p
            variants={textItem}
            className="flex items-center gap-2 text-[0.8125rem] font-semibold uppercase tracking-[0.08em] text-brand"
          >
            <span className="size-1.5 rounded-full bg-accent" aria-hidden />
            After-school learning, simplified
          </motion.p>

          <motion.h1 variants={textItem} id="hero-title" className="mt-5 text-hero font-bold">
            Unlock New Skills <span className="text-accent-text">After School</span>
          </motion.h1>

          <motion.p variants={textItem} className="mt-6 max-w-[34rem] text-lg leading-relaxed text-ink sm:text-xl">
            Discover and book inspiring classes and activities that help your child learn, grow, and
            thrive—all in one place.
          </motion.p>

          <motion.div variants={textItem} className="mt-9 flex flex-wrap items-center gap-3">
            <ButtonLink
              to="/classes"
              size="lg"
              iconRight={
                <ArrowRight
                  className="size-[1.1rem] transition-transform duration-200 group-hover/btn:translate-x-0.5"
                  aria-hidden
                />
              }
              className="group/btn max-sm:w-full"
            >
              Explore Classes
            </ButtonLink>
            <ButtonLink to="/#how-it-works" size="lg" variant="secondary" className="max-sm:w-full">
              How It Works
            </ButtonLink>
          </motion.div>

          <motion.p variants={textItem} className="mt-8 text-base text-muted">
            Made for curious minds. Designed for busy parents.
          </motion.p>
        </motion.div>

        <div className="relative">
          {/* Soft lavender backdrop, offset so the photograph sits forward */}
          <motion.div
            aria-hidden
            className="absolute -bottom-6 -left-6 right-12 top-12 rounded-[2rem] bg-lavender max-sm:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, ease: EASE_OUT, delay: 0.1 }}
          />
          <motion.figure
            className="relative overflow-hidden rounded-media bg-lavender-strong"
            initial={{ clipPath: 'inset(6% 6% 6% 6% round 24px)', opacity: 0 }}
            animate={{ clipPath: 'inset(0% 0% 0% 0% round 24px)', opacity: 1 }}
            transition={{ duration: 0.9, ease: EASE_OUT }}
          >
            <motion.img
              src={sceneImages.hero}
              alt="A mother smiles as she helps her daughter with a lesson on a laptop"
              width={1600}
              height={1068}
              fetchPriority="high"
              decoding="async"
              className="aspect-[4/3] w-full object-cover object-[60%_center] lg:aspect-[5/6] xl:aspect-[1/1]"
              initial={{ scale: 1.06 }}
              animate={{ scale: 1 }}
              transition={{ duration: 1.2, ease: EASE_OUT }}
            />
          </motion.figure>
        </div>
      </div>
    </section>
  )
}
