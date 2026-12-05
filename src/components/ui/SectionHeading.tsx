import type { ReactNode } from 'react'
import { RevealGroup, RevealItem } from '@/components/motion/Reveal'
import { cn } from '@/lib/cn'

/** Heading row used by landing sections: title, supporting line, optional action */
export function SectionHeading({
  id,
  title,
  description,
  action,
  className,
}: {
  id: string
  title: ReactNode
  description?: ReactNode
  action?: ReactNode
  className?: string
}) {
  return (
    <RevealGroup
      as="header"
      className={cn('flex flex-col gap-5 md:flex-row md:items-end md:justify-between md:gap-10', className)}
    >
      <div className="max-w-2xl">
        <RevealItem as="h2" className="text-display font-bold">
          <span id={id}>{title}</span>
        </RevealItem>
        {description && (
          <RevealItem as="p" className="mt-4 text-lg leading-relaxed text-ink">
            {description}
          </RevealItem>
        )}
      </div>
      {action && <RevealItem className="shrink-0">{action}</RevealItem>}
    </RevealGroup>
  )
}
