import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { EASE_OUT } from '@/components/motion/Reveal'
import { cn } from '@/lib/cn'

/** Page title band used by every inner page */
export function PageHeader({
  title,
  description,
  children,
  className,
  tone = 'lavender',
}: {
  title: ReactNode
  description?: ReactNode
  children?: ReactNode
  className?: string
  tone?: 'lavender' | 'plain'
}) {
  return (
    <header className={cn(tone === 'lavender' && 'bg-lavender', className)}>
      <div className="container-page py-12 sm:py-16">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EASE_OUT }}
          className="max-w-2xl"
        >
          <h1 className="text-display font-bold">{title}</h1>
          {description && <p className="mt-4 text-lg leading-relaxed text-ink">{description}</p>}
        </motion.div>
        {children}
      </div>
    </header>
  )
}
