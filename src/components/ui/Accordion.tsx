import { useId, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Plus } from 'lucide-react'
import { cn } from '@/lib/cn'

/**
 * Disclosure accordion: buttons with aria-expanded / aria-controls, any number
 * open at once. Height animates on open; the icon turns into a cross.
 */
export function Accordion({ items }: { items: { title: string; content: ReactNode }[] }) {
  const [open, setOpen] = useState<Set<number>>(() => new Set([0]))
  const baseId = useId()

  const toggle = (i: number) =>
    setOpen((prev) => {
      const next = new Set(prev)
      if (next.has(i)) next.delete(i)
      else next.add(i)
      return next
    })

  return (
    <ul className="space-y-3">
      {items.map((item, i) => {
        const isOpen = open.has(i)
        const buttonId = `${baseId}-b-${i}`
        const panelId = `${baseId}-p-${i}`
        return (
          <li key={item.title} className={cn('rounded-[1.25rem] transition-colors duration-200', isOpen ? 'bg-lavender' : 'bg-lavender-card')}>
            <h3>
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(i)}
                className="flex w-full items-center justify-between gap-6 rounded-[1.25rem] px-5 py-5 text-left sm:px-6"
              >
                <span className="text-base font-semibold text-ink-heading sm:text-lg">{item.title}</span>
                <span
                  className={cn(
                    'flex size-9 shrink-0 items-center justify-center rounded-full transition-[background-color,color,transform] duration-300 ease-[var(--ease-out)]',
                    isOpen ? 'rotate-45 bg-brand text-white' : 'bg-white text-brand',
                  )}
                  aria-hidden
                >
                  <Plus className="size-4" />
                </span>
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1] }}
                  className="overflow-hidden"
                >
                  <div className="max-w-[65ch] space-y-3 px-5 pb-6 text-base leading-relaxed text-ink sm:px-6">{item.content}</div>
                </motion.div>
              )}
            </AnimatePresence>
          </li>
        )
      })}
    </ul>
  )
}
