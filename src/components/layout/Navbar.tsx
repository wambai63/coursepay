import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, ShoppingBag, X } from 'lucide-react'
import { BrandLogo } from '@/components/brand/BrandLogo'
import { ButtonLink } from '@/components/ui/Button'
import { selectCartCount, useCart } from '@/store/cart'
import { useAuth } from '@/store/auth'
import { cn } from '@/lib/cn'

const initialsOf = (name: string) =>
  name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

/** Signed-in visitors see their dashboard instead of the sign-in actions */
function AccountActions({ layout }: { layout: 'bar' | 'menu' }) {
  const user = useAuth((s) => s.user)

  if (user) {
    return layout === 'bar' ? (
      <NavLink
        to="/dashboard"
        className="pressable inline-flex h-11 items-center gap-2 rounded-full bg-lavender py-1 pl-1 pr-4 text-sm font-semibold text-ink-heading hover:bg-lavender-strong"
      >
        <span className="flex size-9 items-center justify-center rounded-full bg-brand text-[0.8125rem] font-bold text-white" aria-hidden>
          {initialsOf(user.name)}
        </span>
        My Dashboard
      </NavLink>
    ) : (
      <ButtonLink to="/dashboard" size="lg" className="col-span-2">
        My Dashboard
      </ButtonLink>
    )
  }

  return layout === 'bar' ? (
    <>
      <ButtonLink to="/login" variant="ghost">
        Sign In
      </ButtonLink>
      <ButtonLink to="/register">Get Started</ButtonLink>
    </>
  ) : (
    <>
      <ButtonLink to="/login" variant="secondary" size="lg">
        Sign In
      </ButtonLink>
      <ButtonLink to="/register" size="lg">
        Get Started
      </ButtonLink>
    </>
  )
}

export const primaryNav = [
  { to: '/', label: 'Home', end: true },
  { to: '/classes', label: 'Explore Classes', end: false },
  { to: '/about', label: 'About', end: false },
  { to: '/faq', label: 'FAQs', end: false },
] as const

function CartButton() {
  const count = useCart(selectCartCount)
  return (
    <NavLink
      to="/cart"
      className="pressable relative inline-flex size-11 items-center justify-center rounded-full text-ink-heading hover:bg-lavender hover:text-brand"
      aria-label={count > 0 ? `Cart, ${count} ${count === 1 ? 'seat' : 'seats'}` : 'Cart, empty'}
    >
      <ShoppingBag className="size-[1.35rem]" strokeWidth={1.9} aria-hidden />
      <AnimatePresence>
        {count > 0 && (
          <motion.span
            key={count}
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.6, opacity: 0 }}
            transition={{ type: 'spring', duration: 0.35, bounce: 0.35 }}
            className="tabular absolute right-0.5 top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[0.6875rem] font-bold text-ink-heading ring-2 ring-white"
            aria-hidden
          >
            {count > 99 ? '99+' : count}
          </motion.span>
        )}
      </AnimatePresence>
    </NavLink>
  )
}

export function Navbar() {
  const [open, setOpen] = useState(false)
  const location = useLocation()

  // Close the mobile menu on navigation and on Escape
  useEffect(() => setOpen(false), [location.pathname])
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-white">
      <nav aria-label="Main" className="container-page flex h-[4.5rem] items-center gap-6 lg:h-20">
        <BrandLogo size="nav" className="max-sm:hidden" />
        <BrandLogo size="navMobile" className="sm:hidden" />

        <ul className="mx-auto hidden items-center gap-1 lg:flex">
          {primaryNav.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'group relative inline-flex h-10 items-center rounded-full px-4 text-base font-medium transition-colors duration-200',
                    isActive ? 'text-ink-heading' : 'text-brand hover:text-ink-heading',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {item.label}
                    <span
                      aria-hidden
                      className={cn(
                        'absolute inset-x-4 bottom-1 h-0.5 origin-left rounded-full bg-accent transition-transform duration-300 ease-[var(--ease-out)]',
                        isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100',
                      )}
                    />
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="ml-auto flex items-center gap-1.5 lg:ml-0">
          <CartButton />
          {/* Wrapped so `hidden` never competes with the button's own display class */}
          <div className="hidden items-center gap-1.5 sm:flex">
            <AccountActions layout="bar" />
          </div>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="pressable inline-flex size-11 items-center justify-center rounded-full text-ink-heading hover:bg-lavender lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
          >
            {open ? <X className="size-6" aria-hidden /> : <Menu className="size-6" aria-hidden />}
          </button>
        </div>
      </nav>

      <MobileNavigation open={open} onClose={() => setOpen(false)} />
    </header>
  )
}

function MobileNavigation({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="scrim"
            className="fixed inset-0 top-[4.5rem] z-40 bg-ink-heading/20 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            aria-hidden
          />
          <motion.div
            key="panel"
            id="mobile-nav"
            className="absolute inset-x-0 top-full z-50 origin-top border-b border-line bg-white lg:hidden"
            initial={{ opacity: 0, transform: 'translateY(-8px)' }}
            animate={{ opacity: 1, transform: 'translateY(0px)' }}
            exit={{ opacity: 0, transform: 'translateY(-6px)', transition: { duration: 0.15 } }}
            transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1] }}
          >
            <div className="container-page pb-6 pt-2">
              <ul className="flex flex-col">
                {primaryNav.map((item) => (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.end}
                      className={({ isActive }) =>
                        cn(
                          'flex h-14 items-center justify-between rounded-xl px-3 text-lg font-medium',
                          isActive ? 'bg-lavender text-ink-heading' : 'text-brand hover:bg-lavender-card',
                        )
                      }
                    >
                      {({ isActive }) => (
                        <>
                          {item.label}
                          {isActive && <span className="size-2 rounded-full bg-accent" aria-hidden />}
                        </>
                      )}
                    </NavLink>
                  </li>
                ))}
              </ul>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <AccountActions layout="menu" />
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
