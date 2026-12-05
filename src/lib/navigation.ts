/** Only allow redirects back into this app, never to another site */
export const safeRedirect = (target: string | null, fallback = '/dashboard') =>
  target && target.startsWith('/') && !target.startsWith('//') ? target : fallback
