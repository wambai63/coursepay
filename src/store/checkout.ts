import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { sessionPersistStorage } from '@/lib/storage'
import type { CheckoutDetailsValues } from '@/lib/validation'
import type { Order, PaymentMethod } from '@/types'

export type CheckoutStep = 'review' | 'details' | 'payment' | 'confirmation'

/**
 * In-progress checkout, kept in sessionStorage so details survive moving
 * between steps and a refresh, but are not left behind on a shared device.
 */
type CheckoutState = {
  step: CheckoutStep
  details: CheckoutDetailsValues | null
  paymentMethod: PaymentMethod
  /** The order just placed, shown on the confirmation step */
  lastOrder: Order | null
  setStep: (step: CheckoutStep) => void
  saveDetails: (details: CheckoutDetailsValues) => void
  setPaymentMethod: (m: PaymentMethod) => void
  complete: (order: Order) => void
  reset: () => void
}

export const useCheckout = create<CheckoutState>()(
  persist(
    (set) => ({
      step: 'review',
      details: null,
      paymentMethod: 'card',
      lastOrder: null,
      setStep: (step) => set({ step }),
      saveDetails: (details) => set({ details }),
      setPaymentMethod: (paymentMethod) => set({ paymentMethod }),
      complete: (order) => set({ lastOrder: order, step: 'confirmation' }),
      reset: () => set({ step: 'review', lastOrder: null }),
    }),
    {
      name: 'coursepay-checkout',
      version: 2,
      storage: sessionPersistStorage,
      // v1 kept only an order id; drop it rather than show a stale confirmation
      migrate: (persisted) => ({ ...(persisted as object), lastOrderId: undefined, lastOrder: null }) as never,
    },
  ),
)
