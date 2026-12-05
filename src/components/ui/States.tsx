import type { ReactNode } from 'react'
import { AlertTriangle, Loader2 } from 'lucide-react'
import { cn } from '@/lib/cn'

/** Empty, loading and error states share one quiet layout */

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon: ReactNode
  title: string
  description?: ReactNode
  action?: ReactNode
  className?: string
}) {
  return (
    <div className={cn('flex flex-col items-center rounded-[1.5rem] bg-lavender-card px-6 py-14 text-center sm:py-16', className)}>
      <span className="flex size-16 items-center justify-center rounded-full bg-lavender text-brand [&>svg]:size-7">
        {icon}
      </span>
      <h2 className="mt-5 text-xl font-bold">{title}</h2>
      {description && <p className="mt-2 max-w-sm text-base text-muted">{description}</p>}
      {action && <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  )
}

export function LoadingState({ label = 'Loading', className }: { label?: string; className?: string }) {
  return (
    <div role="status" className={cn('flex min-h-[40vh] flex-col items-center justify-center gap-3 text-muted', className)}>
      <Loader2 className="size-7 animate-spin text-brand" aria-hidden />
      <span className="text-sm">{label}…</span>
    </div>
  )
}

export function ErrorState({
  title = 'Something went wrong',
  description = 'Please try again. If it keeps happening, refresh the page.',
  action,
}: {
  title?: string
  description?: ReactNode
  action?: ReactNode
}) {
  return (
    <div role="alert" className="flex flex-col items-center rounded-[1.5rem] bg-danger/5 px-6 py-14 text-center">
      <span className="flex size-16 items-center justify-center rounded-full bg-danger/10 text-danger">
        <AlertTriangle className="size-7" aria-hidden />
      </span>
      <h2 className="mt-5 text-xl font-bold">{title}</h2>
      <p className="mt-2 max-w-sm text-base text-muted">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}

/** A clearly labelled notice for anything simulated in the prototype */
export function DemoNotice({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn('flex items-start gap-2.5 rounded-xl bg-accent/12 px-4 py-3 text-sm leading-relaxed text-ink', className)}>
      <span className="mt-0.5 shrink-0 rounded-full bg-accent px-2 py-0.5 text-[0.75rem] font-bold text-ink-heading">Demo</span>
      <span>{children}</span>
    </p>
  )
}
