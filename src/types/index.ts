export type ClassCategory =
  | 'STEM'
  | 'Arts'
  | 'Sports'
  | 'Languages'
  | 'Music'
  | 'Communication'
  | 'Life Skills'

export type DeliveryMode = 'Online' | 'In-person'

export type ClassSession = {
  id: string
  /** Human label, e.g. "Saturdays, 10:00 – 12:00" */
  label: string
  /** ISO date of the first lesson (demonstration data) */
  startDate: string
  spotsLeft: number
}

export type Instructor = {
  name: string
  role: string
}

export type CourseClass = {
  id: string
  slug: string
  title: string
  category: ClassCategory
  /** Short card description */
  description: string
  fullDescription: string
  image: string
  imageAlt: string
  /** Price per seat in naira, stored as a whole number */
  price: number
  minAge: number
  maxAge: number
  duration: string
  durationWeeks: number
  sessions: ClassSession[]
  deliveryMode: DeliveryMode
  location?: string
  /** The lecturer who teaches the class */
  instructor: Instructor
  learningOutcomes: string[]
  requirements: string[]
  maxSeatsPerBooking: number
  /** Seats booked across all orders, worked out by the server */
  enrolledCount?: number
  featured: boolean
  /** ISO date the class was listed, used for "Newest" sorting */
  listedAt: string
}

export type CategoryInfo = {
  id: string
  title: string
  blurb: string
  image: string
  imageAlt: string
  /** Filter values applied on the classes page */
  filters: ClassCategory[]
}

export type CartItem = {
  /** classId + sessionId, so the same class in two sessions is two lines */
  key: string
  classId: string
  sessionId?: string
  quantity: number
  addedAt: number
}

export type AccountType = 'parent' | 'student'

/** Public user profile. Credentials never live on this object. */
export type User = {
  id: string
  name: string
  email: string
  phone?: string
  accountType: AccountType
  /** "admin" unlocks the admin section; set on the server, never by the user */
  role?: 'user' | 'admin'
  createdAt: string
}

export type Student = {
  name: string
  age: number
}

export type PaymentMethod = 'card' | 'transfer'
export type PaymentStatus = 'paid' | 'awaiting'
export type BookingStatus = 'confirmed' | 'reserved' | 'completed'

export type OrderItem = {
  classId: string
  title: string
  image: string
  sessionId?: string
  sessionLabel?: string
  startDate?: string
  quantity: number
  unitPrice: number
}

export type Order = {
  id: string
  reference: string
  createdAt: string
  userId?: string
  parent: { name: string; email: string; phone: string }
  students: Student[]
  notes?: string
  items: OrderItem[]
  total: number
  paymentMethod: PaymentMethod
  paymentStatus: PaymentStatus
  bookingStatus: BookingStatus
  /** Seeded example orders, labelled as samples in the interface */
  sample?: boolean
}

export type ContactMessage = {
  id: string
  name: string
  email: string
  message: string
  handled: boolean
  createdAt: string
}

/** Totals for the admin overview (GET /api/orders/stats) */
export type OrderStats = {
  orders: number
  awaiting: number
  paidRevenue: number
  awaitingRevenue: number
  seats: number
}
