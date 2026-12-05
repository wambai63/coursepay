import { Link } from 'react-router'
import { BrandLogo } from '@/components/brand/BrandLogo'
import { photoCredits } from '@/data/images'

const columns = [
  {
    title: 'Explore',
    links: [
      { to: '/classes', label: 'All Classes' },
      { to: '/#categories', label: 'Categories' },
      { to: '/#popular', label: 'Popular Activities' },
    ],
  },
  {
    title: 'Company',
    links: [
      { to: '/about', label: 'About Us' },
      { to: '/faq', label: 'FAQs' },
      { to: '/contact', label: 'Contact' },
    ],
  },
  {
    title: 'Account',
    links: [
      { to: '/login', label: 'Sign In' },
      { to: '/register', label: 'Create Account' },
      { to: '/dashboard', label: 'My Dashboard' },
    ],
  },
] as const

export function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="bg-canvas">
      <div className="container-page pb-10 pt-16 lg:pt-20">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_2fr]">
          <div className="max-w-xs">
            <BrandLogo size="footer" />
            <p className="mt-5 text-lg font-semibold text-ink-heading">Learn. Grow. Thrive.</p>
            <p className="mt-2 text-base text-muted">
              After-school classes and activities, discovered and booked in one place.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-3">
            {columns.map((col) => (
              <nav key={col.title} aria-label={col.title}>
                <h2 className="text-sm font-semibold text-ink-heading">{col.title}</h2>
                <ul className="mt-4 space-y-3">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        to={link.to}
                        className="text-base text-muted transition-colors duration-200 hover:text-brand"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-4 rounded-2xl bg-lavender-card px-5 py-5 text-sm text-muted md:flex-row md:items-center md:justify-between">
          <p>© {year} Course Pay. A demonstration product; classes and prices shown are samples.</p>
          <ul className="flex gap-6">
            <li>
              <Link to="/privacy" className="hover:text-brand">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link to="/terms" className="hover:text-brand">
                Terms of Service
              </Link>
            </li>
          </ul>
        </div>

        <p className="mt-6 text-[0.8125rem] leading-relaxed text-muted">
          Photography from Pexels and Unsplash, and from Wikimedia Commons:{' '}
          {photoCredits.map((c, i) => (
            <span key={c.source}>
              <a href={c.source} target="_blank" rel="noreferrer" className="underline-offset-2 hover:underline">
                {c.subject}
              </a>{' '}
              by {c.creator}, {c.licence}
              {i < photoCredits.length - 1 ? '; ' : '.'}
            </span>
          ))}
        </p>
      </div>
    </footer>
  )
}
