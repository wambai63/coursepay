import { Link } from 'react-router'
import { brandAssets } from '@/data/images'
import { cn } from '@/lib/cn'

/**
 * The supplied Course Pay logo. Sizes are tuned per placement; the lockup's
 * intrinsic ratio (760 × 342) is reserved so the bar never shifts on load.
 * To replace the logo, swap the files referenced in `brandAssets`.
 */
type LogoSize = 'nav' | 'navMobile' | 'auth' | 'footer'

const heights: Record<LogoSize, string> = {
  nav: 'h-12',
  navMobile: 'h-9',
  auth: 'h-14',
  footer: 'h-16',
}

export function BrandLogo({
  size = 'nav',
  variant = 'lockup',
  linkToHome = true,
  className,
}: {
  size?: LogoSize
  variant?: 'lockup' | 'mark'
  linkToHome?: boolean
  className?: string
}) {
  const img =
    variant === 'mark' ? (
      <img
        src={brandAssets.mark}
        alt="Course Pay"
        width={240}
        height={242}
        className={cn(heights[size], 'w-auto')}
        decoding="async"
      />
    ) : (
      <img
        src={brandAssets.logo}
        alt="Course Pay"
        width={760}
        height={342}
        className={cn(heights[size], 'w-auto')}
        decoding="async"
      />
    )

  if (!linkToHome) return <span className={cn('inline-flex', className)}>{img}</span>

  return (
    <Link
      to="/"
      aria-label="Course Pay home"
      className={cn('pressable inline-flex shrink-0 rounded-lg', className)}
    >
      {img}
    </Link>
  )
}
