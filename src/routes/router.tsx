import { lazy, type ReactNode } from 'react'
import { createBrowserRouter, useRouteError } from 'react-router'
import { RootLayout } from '@/layouts/RootLayout'
import { SiteLayout } from '@/layouts/SiteLayout'
import { AuthLayout } from '@/layouts/AuthLayout'
import { DashboardLayout } from '@/layouts/DashboardLayout'
import { AdminLayout } from '@/layouts/AdminLayout'
import { ButtonLink } from '@/components/ui/Button'
import { ErrorState } from '@/components/ui/States'
import { GuestOnly } from './ProtectedRoute'

// Route-level code splitting: each page loads on first visit
const HomePage = lazy(() => import('@/pages/HomePage'))
const ClassesPage = lazy(() => import('@/pages/ClassesPage'))
const ClassDetailsPage = lazy(() => import('@/pages/ClassDetailsPage'))
const CartPage = lazy(() => import('@/pages/CartPage'))
const CheckoutPage = lazy(() => import('@/pages/CheckoutPage'))
const LoginPage = lazy(() => import('@/pages/LoginPage'))
const RegisterPage = lazy(() => import('@/pages/RegisterPage'))
const ForgotPasswordPage = lazy(() => import('@/pages/ForgotPasswordPage'))
const AboutPage = lazy(() => import('@/pages/AboutPage'))
const FAQPage = lazy(() => import('@/pages/FAQPage'))
const ContactPage = lazy(() => import('@/pages/ContactPage'))
const LegalPage = lazy(() => import('@/pages/LegalPage'))
const DashboardPage = lazy(() => import('@/pages/DashboardPage'))
const MyClassesPage = lazy(() => import('@/pages/MyClassesPage'))
const OrdersPage = lazy(() => import('@/pages/OrdersPage'))
const ProfilePage = lazy(() => import('@/pages/ProfilePage'))
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'))
const AdminOrdersPage = lazy(() => import('@/pages/admin/AdminOrdersPage'))
const AdminClassesPage = lazy(() => import('@/pages/admin/AdminClassesPage'))
const AdminClassFormPage = lazy(() => import('@/pages/admin/AdminClassFormPage'))
const AdminMessagesPage = lazy(() => import('@/pages/admin/AdminMessagesPage'))

function RouteError() {
  const error = useRouteError()
  if (import.meta.env.DEV) console.error(error)
  return (
    <div className="container-page py-20">
      <ErrorState
        title="This page couldn’t load"
        description="Something went wrong while opening this page. Try again, or head back to the home page."
        action={<ButtonLink to="/">Back to home</ButtonLink>}
      />
    </div>
  )
}

const guest = (page: ReactNode) => <GuestOnly>{page}</GuestOnly>

const siteRoutes = {
  element: <SiteLayout />,
  errorElement: <RouteError />,
  children: [
    { index: true, element: <HomePage /> },
    { path: 'classes', element: <ClassesPage /> },
    { path: 'classes/:id', element: <ClassDetailsPage /> },
    { path: 'cart', element: <CartPage /> },
    { path: 'checkout', element: <CheckoutPage /> },
    { path: 'about', element: <AboutPage /> },
    { path: 'faq', element: <FAQPage /> },
    { path: 'contact', element: <ContactPage /> },
    { path: 'privacy', element: <LegalPage kind="privacy" /> },
    { path: 'terms', element: <LegalPage kind="terms" /> },
    {
      path: 'dashboard',
      element: <DashboardLayout />,
      children: [
        { index: true, element: <DashboardPage /> },
        { path: 'classes', element: <MyClassesPage /> },
        { path: 'orders', element: <OrdersPage /> },
        { path: 'profile', element: <ProfilePage /> },
      ],
    },
    {
      path: 'admin',
      element: <AdminLayout />,
      children: [
        { index: true, element: <AdminOrdersPage /> },
        { path: 'classes', element: <AdminClassesPage /> },
        { path: 'classes/new', element: <AdminClassFormPage /> },
        { path: 'classes/:id', element: <AdminClassFormPage /> },
        { path: 'messages', element: <AdminMessagesPage /> },
      ],
    },
    { path: '*', element: <NotFoundPage /> },
  ],
}

const authRoutes = {
  element: <AuthLayout />,
  errorElement: <RouteError />,
  children: [
    { path: 'login', element: guest(<LoginPage />) },
    { path: 'register', element: guest(<RegisterPage />) },
    { path: 'forgot-password', element: guest(<ForgotPasswordPage />) },
  ],
}

export const router = createBrowserRouter([
  { element: <RootLayout />, errorElement: <RouteError />, children: [siteRoutes, authRoutes] },
])
