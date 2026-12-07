import type { User } from '@/types'

/** Sample account created on the server by `npm run seed` (see server/src/scripts/seed.ts) */
export const DEMO_CREDENTIALS = { email: 'demo@coursepay.ng', password: 'demo1234' } as const

export const isAdmin = (user: User | null) => user?.role === 'admin'

export const isDemoUser = (user: User | null) => user?.email === DEMO_CREDENTIALS.email
