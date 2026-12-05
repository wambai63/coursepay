const nairaFormatter = new Intl.NumberFormat('en-NG', {
  style: 'currency',
  currency: 'NGN',
  maximumFractionDigits: 0,
})

/** Format a whole-naira amount, e.g. 25000 -> "₦25,000" */
export const formatNaira = (amount: number) => nairaFormatter.format(amount)

const dateFormatter = new Intl.DateTimeFormat('en-NG', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
})

/** Format an ISO date as "Sat, 14 Nov" */
export const formatShortDate = (iso: string) => dateFormatter.format(new Date(`${iso}T00:00:00`))

export const formatAgeRange = (min: number, max: number) => `Ages ${min}–${max}`

/** "1 student enrolled", "24 students enrolled" */
export const formatEnrolled = (n: number) => `${n.toLocaleString('en-NG')} ${n === 1 ? 'student' : 'students'} enrolled`
