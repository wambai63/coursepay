import { MotionConfig } from 'framer-motion'
import { RouterProvider } from 'react-router'
import { router } from '@/routes/router'

export default function App() {
  return (
    // "user" honours prefers-reduced-motion: transforms are dropped, fades stay
    <MotionConfig reducedMotion="user">
      <RouterProvider router={router} />
    </MotionConfig>
  )
}
