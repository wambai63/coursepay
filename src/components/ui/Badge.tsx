import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

type BadgeTone = 'neutral' | 'brand' | 'onImage' | 'success'

const tones: Record<BadgeTone, string> = {
  neutral: 'bg-lavender text-brand',
  brand: 'bg-brand text-white',
  onImage: 'bg-white/95 text-ink-heading',
  success: 'bg-success/10 text-success',
}

export function Badge({
  tone = 'neutral',
  className,
  children,
}: {
  tone?: BadgeTone
  className?: string
  children: ReactNode
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[0.8125rem] font-semibold leading-none',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}
