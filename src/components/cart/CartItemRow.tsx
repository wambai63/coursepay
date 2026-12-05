import { Link } from 'react-router'
import { motion } from 'framer-motion'
import { CalendarDays, Trash2 } from 'lucide-react'
import { QuantityStepper } from '@/components/ui/QuantityStepper'
import { EASE_OUT } from '@/components/motion/Reveal'
import { seatLimit, sessionLabel } from '@/lib/classes'
import { formatNaira } from '@/lib/currency'
import { useCart, type ResolvedCartLine } from '@/store/cart'

export function CartItemRow({ line, editable = true }: { line: ResolvedCartLine; editable?: boolean }) {
  const { item, course, lineTotal } = line
  const setQuantity = useCart((s) => s.setQuantity)
  const remove = useCart((s) => s.remove)
  const limit = seatLimit(course, item.sessionId)

  return (
    <motion.li
      layout
      initial={false}
      exit={{ opacity: 0, transform: 'translateX(-12px)', transition: { duration: 0.18 } }}
      transition={{ duration: 0.3, ease: EASE_OUT }}
      className="flex gap-4 rounded-[1.25rem] bg-lavender-card p-4 sm:gap-5 sm:p-5"
    >
      <Link to={`/classes/${course.id}`} className="shrink-0 overflow-hidden rounded-xl" tabIndex={-1} aria-hidden>
        <img
          src={course.image}
          alt=""
          width={160}
          height={120}
          loading="lazy"
          className="aspect-[4/3] w-24 object-cover sm:w-32"
        />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-base font-semibold leading-snug sm:text-lg">
              <Link to={`/classes/${course.id}`} className="hover:text-brand">
                {course.title}
              </Link>
            </h3>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
              <CalendarDays className="size-4 shrink-0" aria-hidden />
              <span className="truncate">{sessionLabel(course, item.sessionId)}</span>
            </p>
          </div>
          <p className="tabular shrink-0 text-base font-bold text-ink-heading sm:text-lg">{formatNaira(lineTotal)}</p>
        </div>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4">
          {editable ? (
            <>
              <div className="flex items-center gap-3">
                <QuantityStepper
                  size="sm"
                  value={item.quantity}
                  max={limit}
                  onChange={(q) => setQuantity(item.key, q)}
                  label={`Seats for ${course.title}`}
                />
                <span className="tabular text-sm text-muted max-sm:hidden">{formatNaira(course.price)} each</span>
              </div>
              <button
                type="button"
                onClick={() => remove(item.key)}
                className="pressable inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-muted hover:bg-danger/10 hover:text-danger"
                aria-label={`Remove ${course.title} from cart`}
              >
                <Trash2 className="size-4" aria-hidden />
                Remove
              </button>
            </>
          ) : (
            <span className="tabular text-sm text-muted">
              {item.quantity} {item.quantity === 1 ? 'seat' : 'seats'} × {formatNaira(course.price)}
            </span>
          )}
        </div>
      </div>
    </motion.li>
  )
}
