import type { ReactNode } from 'react'

/** Consistent title row for every dashboard page */
export function DashboardHeader({ title, description, action }: { title: string; description?: ReactNode; action?: ReactNode }) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-3xl font-bold tracking-[-0.025em] sm:text-4xl">{title}</h1>
        {description && <p className="mt-2 text-base text-muted sm:text-lg">{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </header>
  )
}
