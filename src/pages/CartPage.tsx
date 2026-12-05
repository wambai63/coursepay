import { useState } from 'react'
import { Link } from 'react-router'
import { AnimatePresence } from 'framer-motion'
import { ArrowLeft, ArrowRight, ShoppingBag } from 'lucide-react'
import { CartItemRow } from '@/components/cart/CartItemRow'
import { OrderSummary } from '@/components/cart/OrderSummary'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { EmptyState, LoadingState } from '@/components/ui/States'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { resolveCartLines, useCart } from '@/store/cart'
import { isCatalogueLoading, useCatalogue } from '@/store/catalogue'
import { useCheckout } from '@/store/checkout'

export default function CartPage() {
  useDocumentTitle('Your Cart')
  const items = useCart((s) => s.items)
  const clear = useCart((s) => s.clear)
  const resetCheckout = useCheckout((s) => s.reset)
  const [confirmClear, setConfirmClear] = useState(false)

  const classes = useCatalogue((s) => s.classes)
  const loading = useCatalogue(isCatalogueLoading)
  const lines = resolveCartLines(items, classes)
  const subtotal = lines.reduce((n, l) => n + l.lineTotal, 0)
  const seats = lines.reduce((n, l) => n + l.item.quantity, 0)

  return (
    <div className="container-page pb-24 pt-10 sm:pt-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-display font-bold">Your Cart</h1>
        {lines.length > 0 && (
          <Link
            to="/classes"
            className="group inline-flex items-center gap-1.5 font-semibold text-brand underline-offset-4 hover:underline"
          >
            <ArrowLeft className="size-4 transition-transform duration-200 group-hover:-translate-x-0.5" aria-hidden />
            Continue Exploring
          </Link>
        )}
      </div>

      {loading && items.length > 0 ? (
        <LoadingState label="Loading your cart" />
      ) : lines.length === 0 ? (
        <EmptyState
          className="mt-10"
          icon={<ShoppingBag aria-hidden />}
          title="Your cart is empty"
          description="When you find a class your child will love, add it here and book everything in one checkout."
          action={<ButtonLink to="/classes">Explore Classes</ButtonLink>}
        />
      ) : (
        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_22rem] lg:gap-12">
          <section aria-labelledby="cart-items">
            <div className="mb-4 flex items-center justify-between">
              <h2 id="cart-items" className="tabular text-base font-semibold text-ink-heading">
                {lines.length} {lines.length === 1 ? 'class' : 'classes'}
              </h2>
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="text-sm font-semibold text-muted underline-offset-4 hover:text-danger hover:underline"
              >
                Clear cart
              </button>
            </div>
            <ul className="space-y-4">
              <AnimatePresence initial={false}>
                {lines.map((line) => (
                  <CartItemRow key={line.item.key} line={line} />
                ))}
              </AnimatePresence>
            </ul>
          </section>

          <aside aria-label="Order summary">
            <div className="lg:sticky lg:top-28">
              <OrderSummary seats={seats} subtotal={subtotal}>
                <ButtonLink
                  to="/checkout"
                  size="lg"
                  className="w-full"
                  onClick={resetCheckout}
                  iconRight={<ArrowRight className="size-5" aria-hidden />}
                >
                  Proceed to Checkout
                </ButtonLink>
                <p className="mt-3 text-center text-[0.8125rem] text-muted">
                  Payment is simulated in this demonstration.
                </p>
              </OrderSummary>
            </div>
          </aside>
        </div>
      )}

      <Modal
        open={confirmClear}
        onClose={() => setConfirmClear(false)}
        title="Clear your cart?"
        description="This removes every class from your cart. You can add them again at any time."
        footer={
          <>
            <Button variant="secondary" className="flex-1" onClick={() => setConfirmClear(false)}>
              Keep classes
            </Button>
            <Button
              className="flex-1 bg-danger hover:bg-danger/90"
              onClick={() => {
                clear()
                setConfirmClear(false)
              }}
            >
              Clear cart
            </Button>
          </>
        }
      />
    </div>
  )
}
