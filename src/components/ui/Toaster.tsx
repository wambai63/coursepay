import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, Info, AlertCircle, X } from 'lucide-react'
import { Link } from 'react-router'
import { useToasts, type ToastTone } from '@/store/toast'
import { cn } from '@/lib/cn'

const icons: Record<ToastTone, typeof Info> = {
  success: CheckCircle2,
  info: Info,
  error: AlertCircle,
}

const iconTone: Record<ToastTone, string> = {
  success: 'text-success',
  info: 'text-brand',
  error: 'text-danger',
}

/** One toaster for the whole app. Toasts enter and leave from the same edge. */
export function Toaster() {
  const { toasts, dismiss } = useToasts()

  return (
    <div
      aria-live="polite"
      aria-relevant="additions"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-[60] flex flex-col items-center gap-2 p-4 sm:items-end sm:p-6"
      style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom))' }}
    >
      <AnimatePresence initial={false}>
        {toasts.map((t) => {
          const Icon = icons[t.tone]
          return (
            <motion.div
              key={t.id}
              layout
              role="status"
              initial={{ opacity: 0, transform: 'translateY(16px) scale(0.98)' }}
              animate={{ opacity: 1, transform: 'translateY(0px) scale(1)' }}
              exit={{ opacity: 0, transform: 'translateY(8px) scale(0.98)', transition: { duration: 0.15 } }}
              transition={{ duration: 0.32, ease: [0.23, 1, 0.32, 1] }}
              className="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl bg-white p-4 shadow-float ring-1 ring-line"
            >
              <Icon className={cn('mt-0.5 size-5 shrink-0', iconTone[t.tone])} aria-hidden />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-ink-heading">{t.title}</p>
                {t.description && <p className="mt-0.5 truncate text-sm text-muted">{t.description}</p>}
                {t.action && (
                  <Link
                    to={t.action.href}
                    onClick={() => dismiss(t.id)}
                    className="mt-2 inline-block text-sm font-semibold text-brand underline-offset-4 hover:underline"
                  >
                    {t.action.label}
                  </Link>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismiss(t.id)}
                className="pressable -m-1 rounded-full p-1 text-muted hover:bg-lavender hover:text-ink-heading"
                aria-label="Dismiss notification"
              >
                <X className="size-4" aria-hidden />
              </button>
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}
