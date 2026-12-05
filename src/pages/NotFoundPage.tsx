import { ButtonLink } from '@/components/ui/Button'

export default function NotFoundPage() {
  return (
    <section className="container-page flex min-h-[60vh] flex-col items-center justify-center py-24 text-center">
      <p className="tabular text-6xl font-bold text-accent-text">404</p>
      <h1 className="mt-4 text-display font-bold">We couldn’t find that page</h1>
      <p className="mt-4 max-w-md text-lg text-muted">The link may be out of date. Try browsing classes instead.</p>
      <div className="mt-8 flex gap-3">
        <ButtonLink to="/classes">Explore Classes</ButtonLink>
        <ButtonLink to="/" variant="secondary">
          Home
        </ButtonLink>
      </div>
    </section>
  )
}
