import { motion, type Variants } from 'framer-motion'
import type { ReactNode } from 'react'

/**
 * Section entrances. Parts of a section rise in turn (heading, then text,
 * then media) once, as the section enters. Reduced motion is handled
 * globally by <MotionConfig reducedMotion="user">, which keeps the fade
 * and drops the travel.
 */
export const EASE_OUT = [0.23, 1, 0.32, 1] as const

const group: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
}

export const riseItem: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE_OUT } },
}

type As = 'div' | 'section' | 'ul' | 'ol' | 'header'

export function RevealGroup({
  as = 'div',
  className,
  children,
  amount = 0.25,
}: {
  as?: As
  className?: string
  children: ReactNode
  amount?: number
}) {
  const Comp = motion[as]
  return (
    <Comp
      className={className}
      variants={group}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount }}
    >
      {children}
    </Comp>
  )
}

export function RevealItem({
  as = 'div',
  className,
  children,
}: {
  as?: 'div' | 'li' | 'p' | 'h1' | 'h2' | 'figure'
  className?: string
  children: ReactNode
}) {
  const Comp = motion[as]
  return (
    <Comp className={className} variants={riseItem}>
      {children}
    </Comp>
  )
}
