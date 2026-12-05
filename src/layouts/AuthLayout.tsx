import { Suspense } from 'react'
import { Link, Outlet } from 'react-router'
import { ArrowLeft } from 'lucide-react'
import { BrandLogo } from '@/components/brand/BrandLogo'
import { sceneImages } from '@/data/images'

/** Split screen: the form on the left, a quiet photograph on the right (desktop only) */
export function AuthLayout() {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_1.05fr]">
      <div className="flex flex-col px-5 py-6 sm:px-10 lg:px-16 lg:py-10">
        <div className="flex items-center justify-between">
          <BrandLogo size="auth" />
          <Link
            to="/"
            className="group inline-flex items-center gap-1.5 text-sm font-semibold text-brand underline-offset-4 hover:underline"
          >
            <ArrowLeft className="size-4 transition-transform duration-200 group-hover:-translate-x-0.5" aria-hidden />
            Back to site
          </Link>
        </div>
        <main id="main" className="flex flex-1 items-center py-12">
          <div className="mx-auto w-full max-w-md">
            <Suspense fallback={<div className="min-h-96" aria-busy="true" />}>
              <Outlet />
            </Suspense>
          </div>
        </main>
        <p className="text-center text-[0.8125rem] text-muted">
          Demonstration sign-in. Accounts are stored only in this browser and are not secure.
        </p>
      </div>

      <div className="relative hidden p-4 lg:block">
        <div className="sticky top-4 h-[calc(100dvh-2rem)] overflow-hidden rounded-[2rem] bg-lavender">
          <img
            src={sceneImages.hero}
            alt=""
            width={1600}
            height={1068}
            className="size-full object-cover object-[62%_center]"
          />
          <div className="absolute inset-x-6 bottom-6 rounded-[1.25rem] bg-white/95 p-6">
            <p className="text-2xl font-bold tracking-[-0.02em] text-ink-heading">Learn. Grow. Thrive.</p>
            <p className="mt-2 text-base text-ink">
              Every class, booking and payment for your child, kept together in one place.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
