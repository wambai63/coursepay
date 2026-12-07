import { Suspense } from 'react'
import { Outlet } from 'react-router'
import { ShieldAlert } from 'lucide-react'
import { DashboardMobileNav, DashboardSidebar } from '@/components/dashboard/DashboardSidebar'
import { ButtonLink } from '@/components/ui/Button'
import { EmptyState, LoadingState } from '@/components/ui/States'
import { isAdmin } from '@/lib/demo'
import { ProtectedRoute } from '@/routes/ProtectedRoute'
import { useAuth } from '@/store/auth'

/** Signed-in, non-admin visitors see a clear message instead of the admin tools */
function AdminOnly({ children }: { children: React.ReactNode }) {
  const user = useAuth((s) => s.user)
  if (!isAdmin(user)) {
    return (
      <div className="container-page py-20">
        <EmptyState
          icon={<ShieldAlert aria-hidden />}
          title="Admins only"
          description="This area is for the Course Pay team. Your account doesn’t have admin access."
          action={<ButtonLink to="/dashboard">Go to my dashboard</ButtonLink>}
        />
      </div>
    )
  }
  return <>{children}</>
}

/**
 * The admin area. This guard only controls what the interface shows: every
 * admin request is checked again on the server (requireAdmin), so hiding or
 * showing these pages can't grant or bypass access.
 */
export function AdminLayout() {
  return (
    <ProtectedRoute>
      <AdminOnly>
        <div className="container-page grid gap-8 pb-24 pt-8 sm:pt-12 lg:grid-cols-[16rem_1fr] lg:gap-12">
          <DashboardSidebar section="admin" />
          <div className="min-w-0 space-y-6">
            <DashboardMobileNav section="admin" />
            <Suspense fallback={<LoadingState label="Loading admin" />}>
              <Outlet />
            </Suspense>
          </div>
        </div>
      </AdminOnly>
    </ProtectedRoute>
  )
}
