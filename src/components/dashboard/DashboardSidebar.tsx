import { NavLink, useNavigate } from 'react-router'
import {
  ArrowLeft,
  BookOpen,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Mail,
  Receipt,
  ShieldCheck,
  UserRound,
  type LucideIcon,
} from 'lucide-react'
import { isAdmin } from '@/lib/demo'
import { useAuth } from '@/store/auth'
import { toast } from '@/store/toast'
import { cn } from '@/lib/cn'

export type NavItem = { to: string; label: string; icon: LucideIcon; end: boolean }

export const dashboardNav: NavItem[] = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/dashboard/classes', label: 'My Classes', icon: BookOpen, end: false },
  { to: '/dashboard/orders', label: 'Orders', icon: Receipt, end: false },
  { to: '/dashboard/profile', label: 'Profile', icon: UserRound, end: false },
]

export const adminNav: NavItem[] = [
  { to: '/admin', label: 'Orders', icon: Receipt, end: true },
  { to: '/admin/classes', label: 'Classes', icon: GraduationCap, end: false },
  { to: '/admin/messages', label: 'Messages', icon: Mail, end: false },
  { to: '/dashboard', label: 'My dashboard', icon: ArrowLeft, end: true },
]

/** The menu for a section; admins also get a link into the admin area from their dashboard */
function useNav(section: 'dashboard' | 'admin') {
  const user = useAuth((s) => s.user)
  if (section === 'admin') return adminNav
  return isAdmin(user)
    ? [...dashboardNav, { to: '/admin', label: 'Admin', icon: ShieldCheck, end: false }]
    : dashboardNav
}

function useSignOut() {
  const signOut = useAuth((s) => s.signOut)
  const navigate = useNavigate()
  return async () => {
    await signOut()
    toast({ tone: 'info', title: 'You’ve signed out' })
    navigate('/', { replace: true })
  }
}

/** Desktop: a sticky sidebar. */
export function DashboardSidebar({ section = 'dashboard' }: { section?: 'dashboard' | 'admin' }) {
  const user = useAuth((s) => s.user)
  const nav = useNav(section)
  const onSignOut = useSignOut()
  const initials = (user?.name ?? '?')
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  return (
    <aside aria-label={section === 'admin' ? 'Admin' : 'Dashboard'} className="hidden lg:block">
      <div className="sticky top-28 rounded-[1.25rem] bg-lavender-card p-4">
        <div className="flex items-center gap-3 px-2 pb-4 pt-2">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brand text-sm font-bold text-white" aria-hidden>
            {initials}
          </span>
          <div className="min-w-0">
            <p className="truncate text-base font-semibold text-ink-heading">{user?.name}</p>
            <p className="text-sm text-muted">
              {section === 'admin' ? 'Administrator' : user?.accountType === 'student' ? 'Student' : 'Parent or guardian'}
            </p>
          </div>
        </div>
        <nav aria-label={section === 'admin' ? 'Admin sections' : 'Dashboard sections'}>
          <ul className="space-y-1">
            {nav.map(({ to, label, icon: Icon, end }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    cn(
                      'pressable flex h-11 items-center gap-3 rounded-xl px-3 text-base font-medium',
                      isActive ? 'bg-white text-ink-heading shadow-[0_1px_2px_rgb(33_16_68/0.06)]' : 'text-muted hover:bg-lavender hover:text-ink-heading',
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon className={cn('size-5', isActive ? 'text-brand' : '')} aria-hidden />
                      {label}
                      {isActive && <span className="ml-auto size-1.5 rounded-full bg-accent" aria-hidden />}
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <button
          type="button"
          onClick={onSignOut}
          className="pressable mt-4 flex h-11 w-full items-center gap-3 rounded-xl px-3 text-base font-medium text-muted hover:bg-danger/8 hover:text-danger"
        >
          <LogOut className="size-5" aria-hidden />
          Sign out
        </button>
      </div>
    </aside>
  )
}

/** Phones and tablets: a compact horizontal tab bar under the page title. */
export function DashboardMobileNav({ section = 'dashboard' }: { section?: 'dashboard' | 'admin' }) {
  const onSignOut = useSignOut()
  const nav = useNav(section)
  return (
    <nav aria-label={section === 'admin' ? 'Admin sections' : 'Dashboard sections'} className="lg:hidden">
      <ul className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
        {nav.map(({ to, label, icon: Icon, end }) => (
          <li key={to} className="shrink-0">
            <NavLink
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  'pressable flex h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold',
                  isActive ? 'bg-brand text-white' : 'bg-white text-ink-heading ring-1 ring-inset ring-line',
                )
              }
            >
              <Icon className="size-4" aria-hidden />
              {label}
            </NavLink>
          </li>
        ))}
        <li className="shrink-0">
          <button
            type="button"
            onClick={onSignOut}
            className="pressable flex h-10 items-center gap-2 rounded-full bg-white px-4 text-sm font-semibold text-muted ring-1 ring-inset ring-line"
          >
            <LogOut className="size-4" aria-hidden />
            Sign out
          </button>
        </li>
      </ul>
    </nav>
  )
}
