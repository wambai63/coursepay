import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router'
import { Toaster } from '@/components/ui/Toaster'
import { useAuth } from '@/store/auth'
import { useCart } from '@/store/cart'
import { useCatalogue } from '@/store/catalogue'

/** Scroll to the top on page change, or to the hash target when one is given */
function ScrollManager() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1))
      if (el) {
        el.scrollIntoView()
        return
      }
    }
    window.scrollTo(0, 0)
  }, [pathname, hash])
  return null
}

/** Load the catalogue and confirm the stored sign-in once per visit */
function AppData() {
  useEffect(() => {
    void useAuth.getState().refresh()
    void useCatalogue
      .getState()
      .load()
      .then(() => {
        const { classes, status } = useCatalogue.getState()
        if (status === 'ready') useCart.getState().prune(new Set(classes.map((c) => c.id)))
      })
  }, [])
  return null
}

/** Wraps every route, so app-wide pieces (toasts with links) live inside the router */
export function RootLayout() {
  return (
    <>
      <AppData />
      <ScrollManager />
      <Outlet />
      <Toaster />
    </>
  )
}
