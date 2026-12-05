import { Suspense } from 'react'
import { Outlet } from 'react-router'
import { DashboardMobileNav, DashboardSidebar } from '@/components/dashboard/DashboardSidebar'
import { LoadingState } from '@/components/ui/States'
import { ProtectedRoute } from '@/routes/ProtectedRoute'

export function DashboardLayout() {
  return (
    <ProtectedRoute>
      <div className="container-page grid gap-8 pb-24 pt-8 sm:pt-12 lg:grid-cols-[16rem_1fr] lg:gap-12">
        <DashboardSidebar />
        <div className="min-w-0 space-y-6">
          <DashboardMobileNav />
          <Suspense fallback={<LoadingState label="Loading your dashboard" />}>
            <Outlet />
          </Suspense>
        </div>
      </div>
    </ProtectedRoute>
  )
}
