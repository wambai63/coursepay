import { useEffect, useId, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { cn } from '@/lib/cn'

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

/**
 * Accessible dialog: focus moves in and is trapped, Escape and the scrim
 * close it, body scroll is locked, and focus returns to the trigger.
 * `variant="sheet"` slides from the bottom on phones (used for filters).
 */
export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  variant = 'dialog',
}: {
  open: boolean
  onClose: () => void
  title: string
  description?: ReactNode
  children?: ReactNode
  footer?: ReactNode
  variant?: 'dialog' | 'sheet'
}) {
  const panelRef = useRef<HTMLDivElement>(null)
  // Latest handler, without re-running the focus effect on every render
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose
  const titleId = useId()
  const descId = useId()

  useEffect(() => {
    if (!open) return
    const previouslyFocused = document.activeElement as HTMLElement | null
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'

    const frame = requestAnimationFrame(() => {
      const first = panelRef.current?.querySelector<HTMLElement>(FOCUSABLE)
      ;(first ?? panelRef.current)?.focus()
    })

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        onCloseRef.current()
        return
      }
      if (e.key !== 'Tab' || !panelRef.current) return
      const nodes = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE))
      if (!nodes.length) return
      const first = nodes[0]
      const last = nodes[nodes.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey)

    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
      previouslyFocused?.focus?.()
    }
  }, [open])

  const isSheet = variant === 'sheet'

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className={cn('fixed inset-0 z-[80] flex justify-center', isSheet ? 'items-end sm:items-center' : 'items-center p-4')}>
          <motion.div
            className="absolute inset-0 bg-ink-heading/40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            aria-hidden
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={description ? descId : undefined}
            tabIndex={-1}
            className={cn(
              'relative flex max-h-[90dvh] w-full flex-col bg-white shadow-float outline-none',
              isSheet ? 'rounded-t-[1.5rem] sm:max-w-lg sm:rounded-[1.5rem]' : 'max-w-md rounded-[1.5rem]',
            )}
            initial={isSheet ? { opacity: 0, transform: 'translateY(24px)' } : { opacity: 0, transform: 'scale(0.96)' }}
            animate={isSheet ? { opacity: 1, transform: 'translateY(0px)' } : { opacity: 1, transform: 'scale(1)' }}
            exit={
              isSheet
                ? { opacity: 0, transform: 'translateY(16px)', transition: { duration: 0.18 } }
                : { opacity: 0, transform: 'scale(0.97)', transition: { duration: 0.15 } }
            }
            transition={{ duration: 0.28, ease: [0.32, 0.72, 0, 1] }}
          >
            <div className="flex items-start justify-between gap-4 px-6 pb-2 pt-6">
              <div>
                <h2 id={titleId} className="text-xl font-bold">
                  {title}
                </h2>
                {description && (
                  <p id={descId} className="mt-1 text-base text-muted">
                    {description}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="pressable -mr-2 -mt-1 flex size-10 shrink-0 items-center justify-center rounded-full text-muted hover:bg-lavender hover:text-ink-heading"
                aria-label="Close"
              >
                <X className="size-5" aria-hidden />
              </button>
            </div>
            {children ? <div className="overflow-y-auto px-6 py-4">{children}</div> : <div className="h-2" />}
            {footer && (
              <div className="flex gap-3 px-6 pb-6 pt-2" style={{ paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom))' }}>
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
