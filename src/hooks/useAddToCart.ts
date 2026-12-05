import { useCallback } from 'react'
import { useCart } from '@/store/cart'
import { toast } from '@/store/toast'
import type { CourseClass } from '@/types'

/** Adds a class to the cart and gives the visitor clear feedback either way */
export function useAddToCart() {
  const add = useCart((s) => s.add)

  return useCallback(
    (course: CourseClass, sessionId?: string, quantity = 1) => {
      const session = sessionId ?? course.sessions[0]?.id
      const result = add(course.id, session, quantity)

      if (result.status === 'at-limit') {
        toast({
          tone: 'info',
          title: `${course.title} is already in your cart`,
          description: `This booking is limited to ${result.limit} ${result.limit === 1 ? 'seat' : 'seats'}.`,
          action: { label: 'View cart', href: '/cart' },
        })
        return result
      }

      toast({
        tone: 'success',
        title: result.status === 'added' ? 'Added to your cart' : 'Seat added',
        description:
          result.status === 'added'
            ? `${course.title}${result.quantity > 1 ? ` · ${result.quantity} seats` : ''}`
            : `${course.title} · ${result.quantity} seats`,
        action: { label: 'View cart', href: '/cart' },
      })
      return result
    },
    [add],
  )
}
