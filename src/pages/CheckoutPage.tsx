import { useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Pencil, ShoppingBag } from 'lucide-react'
import { CartItemRow } from '@/components/cart/CartItemRow'
import { OrderSummary } from '@/components/cart/OrderSummary'
import { CheckoutSteps } from '@/components/checkout/CheckoutSteps'
import { ConfirmationPanel } from '@/components/checkout/ConfirmationPanel'
import { DetailsStep } from '@/components/checkout/DetailsStep'
import { PaymentStep } from '@/components/checkout/PaymentStep'
import { EASE_OUT } from '@/components/motion/Reveal'
import { Button, ButtonLink } from '@/components/ui/Button'
import { EmptyState, LoadingState } from '@/components/ui/States'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { api, ApiError, errorMessage } from '@/lib/api'
import { MAX_CHILDREN_PER_BOOKING } from '@/lib/booking'
import { formatNaira } from '@/lib/currency'
import { resolveCartLines, useCart } from '@/store/cart'
import { useCheckout, type CheckoutStep } from '@/store/checkout'
import { isCatalogueLoading, useCatalogue } from '@/store/catalogue'
import { toast } from '@/store/toast'
import type { Order, PaymentMethod } from '@/types'

export default function CheckoutPage() {
  useDocumentTitle('Checkout')
  const items = useCart((s) => s.items)
  const clearCart = useCart((s) => s.clear)
  const { step, setStep, details, lastOrder, complete } = useCheckout()
  const classes = useCatalogue((s) => s.classes)
  const catalogueLoading = useCatalogue(isCatalogueLoading)
  const headingRef = useRef<HTMLDivElement>(null)

  const lines = resolveCartLines(items, classes)
  const subtotal = lines.reduce((n, l) => n + l.lineTotal, 0)
  const seats = lines.reduce((n, l) => n + l.item.quantity, 0)
  // A cart with items always means a new checkout, even after a completed one
  const completedOrder =
    step === 'confirmation' && lines.length === 0 ? (lastOrder ?? undefined) : undefined

  // Details can't be reached without a cart, and payment can't be reached without details
  const safeStep: CheckoutStep =
    completedOrder ? 'confirmation' : step === 'payment' && !details ? 'details' : step === 'confirmation' ? 'review' : step

  const go = (next: CheckoutStep) => setStep(next)

  // Move focus and scroll to the top of each new step
  useEffect(() => {
    window.scrollTo({ top: 0 })
    headingRef.current?.focus({ preventScroll: true })
  }, [safeStep])

  /** Send the booking to the API; prices, seats and totals are worked out on the server */
  const placeOrder = async (method: PaymentMethod) => {
    if (!details) return
    try {
      const order = await api<Order>('/orders', {
        method: 'POST',
        body: {
          parentName: details.parentName,
          email: details.email,
          phone: details.phone,
          students: details.students,
          notes: details.notes || undefined,
          paymentMethod: method,
          items: lines.map(({ item }) => ({
            classId: item.classId,
            sessionId: item.sessionId,
            quantity: item.quantity,
          })),
        },
      })
      clearCart()
      complete(order)
      // Spots left have changed
      void useCatalogue.getState().load()
    } catch (err) {
      toast({ tone: 'error', title: 'We couldn’t place your booking', description: errorMessage(err) })
      // A full session or a changed price: refresh so the cart shows current details
      if (err instanceof ApiError && (err.status === 409 || err.status === 400)) void useCatalogue.getState().load()
    }
  }

  if (!completedOrder && catalogueLoading && items.length > 0) {
    return <LoadingState label="Loading your booking" />
  }

  if (!completedOrder && lines.length === 0) {
    return (
      <div className="container-page py-16">
        <EmptyState
          icon={<ShoppingBag aria-hidden />}
          title="There’s nothing to check out yet"
          description="Add a class to your cart first, then come back here to book."
          action={<ButtonLink to="/classes">Explore Classes</ButtonLink>}
        />
      </div>
    )
  }

  return (
    <div className="container-page pb-24 pt-10 sm:pt-14">
      <div className="mx-auto max-w-3xl">
        <CheckoutSteps current={safeStep} onSelect={go} />
      </div>

      <div ref={headingRef} tabIndex={-1} className="outline-none" />

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={safeStep}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8, transition: { duration: 0.15 } }}
          transition={{ duration: 0.35, ease: EASE_OUT }}
          className="mt-12"
        >
          {safeStep === 'confirmation' && completedOrder ? (
            <ConfirmationPanel order={completedOrder} />
          ) : (
            <div className="grid gap-10 lg:grid-cols-[1fr_22rem] lg:gap-14">
              <div className="min-w-0">
                {safeStep === 'review' && (
                  <section aria-labelledby="review-heading">
                    <div className="flex items-end justify-between gap-4">
                      <h1 id="review-heading" className="text-3xl font-bold tracking-[-0.025em]">
                        Review your classes
                      </h1>
                      <ButtonLink to="/cart" variant="ghost" size="sm" iconLeft={<Pencil className="size-3.5" aria-hidden />}>
                        Edit cart
                      </ButtonLink>
                    </div>
                    <ul className="mt-6 space-y-4">
                      {lines.map((line) => (
                        <CartItemRow key={line.item.key} line={line} editable={false} />
                      ))}
                    </ul>
                    <div className="mt-8 flex justify-end">
                      <Button size="lg" onClick={() => go('details')} iconRight={<ArrowRight className="size-5" aria-hidden />}>
                        Continue to details
                      </Button>
                    </div>
                  </section>
                )}

                {safeStep === 'details' && (
                  <>
                    <h1 className="mb-8 text-3xl font-bold tracking-[-0.025em]">Your details</h1>
                    <DetailsStep maxStudents={Math.min(MAX_CHILDREN_PER_BOOKING, Math.max(1, seats))} onBack={() => go('review')} onNext={() => go('payment')} />
                  </>
                )}

                {safeStep === 'payment' && (
                  <>
                    <h1 className="mb-8 text-3xl font-bold tracking-[-0.025em]">Payment</h1>
                    <PaymentStep total={subtotal} onBack={() => go('details')} onPay={placeOrder} />
                  </>
                )}
              </div>

              <aside aria-label="Order summary" className="lg:order-none">
                <div className="lg:sticky lg:top-28">
                  <OrderSummary seats={seats} subtotal={subtotal}>
                    <ul className="space-y-2 text-sm">
                      {lines.map(({ item, course, lineTotal }) => (
                        <li key={item.key} className="flex justify-between gap-3">
                          <span className="min-w-0 truncate text-ink">
                            {course.title} × {item.quantity}
                          </span>
                          <span className="tabular shrink-0 text-ink-heading">
                            {formatNaira(lineTotal)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </OrderSummary>
                </div>
              </aside>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
