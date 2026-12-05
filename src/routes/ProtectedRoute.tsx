import type { ReactNode } from 'react'
import { Navigate, useLocation, useSearchParams } from 'react-router'
import { safeRedirect } from '@/lib/navigation'
import { useAuth } from '@/store/auth'

/**
 * Frontend route guard for the demo. It only controls what the interface
 * shows; real protection must happen on a server that checks every request.
 */
export function ProtectedRoute({ children }: { children: ReactNode }) {
  const user = useAuth((s) => s.user)
  const location = useLocation()

  if (!user) {
    const redirect = encodeURIComponent(location.pathname + location.search)
    return <Navigate to={`/login?redirect=${redirect}`} replace state={{ fromGuard: true }} />
  }
  return <>{children}</>
}

/** Sends signed-in visitors away from the sign-in and register screens */
export function GuestOnly({ children }: { children: ReactNode }) {
  const user = useAuth((s) => s.user)
  const [params] = useSearchParams()
  return user ? <Navigate to={safeRedirect(params.get('redirect'))} replace /> : <>{children}</>
}
