/**
 * Request validation. Rules mirror the frontend's src/lib/validation.ts so a
 * form that passes in the browser also passes here.
 */
import { z } from 'zod'
import { CATEGORIES, DELIVERY_MODES } from '../models/Course.js'

/** Most children one booking can include (the website uses the same number) */
export const MAX_CHILDREN_PER_BOOKING = 5

const nigerianPhone = /^(\+?234|0)[789][01]\d{8}$/
const phone = z
  .string()
  .trim()
  .refine((v) => nigerianPhone.test(v.replace(/[\s-]/g, '')), 'Enter a Nigerian phone number, e.g. 0803 123 4567')

const email = z.string().trim().toLowerCase().email('Enter a valid email address')
const fullName = z.string().trim().min(2, 'Enter a full name').max(80, 'Keep the name under 80 characters')
const accountType = z.enum(['parent', 'student'])

export const registerSchema = z.object({
  name: fullName,
  email,
  password: z
    .string()
    .min(8, 'Use at least 8 characters')
    .max(128)
    .regex(/[A-Za-z]/, 'Include at least one letter')
    .regex(/\d/, 'Include at least one number'),
  accountType: accountType.default('parent'),
})

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Enter your password'),
})

export const profileSchema = z.object({
  name: fullName,
  email,
  phone: z.union([phone, z.literal('')]).optional(),
  accountType,
})

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: registerSchema.shape.password,
})

export const createOrderSchema = z.object({
  parentName: fullName,
  email,
  phone,
  students: z
    .array(z.object({ name: fullName, age: z.number().int().min(3).max(18) }))
    .min(1, 'Add at least one student')
    .max(MAX_CHILDREN_PER_BOOKING, `You can book for up to ${MAX_CHILDREN_PER_BOOKING} children at a time`),
  notes: z.string().trim().max(500).optional(),
  paymentMethod: z.enum(['card', 'transfer']),
  items: z
    .array(
      z.object({
        classId: z.string().min(1),
        sessionId: z.string().optional(),
        quantity: z
          .number()
          .int()
          .min(1)
          .max(MAX_CHILDREN_PER_BOOKING, `Up to ${MAX_CHILDREN_PER_BOOKING} seats per class in one booking`),
      }),
    )
    .min(1, 'Your cart is empty'),
})

export const orderStatusSchema = z
  .object({
    paymentStatus: z.enum(['paid', 'awaiting']).optional(),
    bookingStatus: z.enum(['confirmed', 'reserved', 'completed']).optional(),
  })
  .refine((v) => v.paymentStatus || v.bookingStatus, 'Nothing to update')

export const adminOrdersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  q: z.string().trim().max(100).optional(),
  paymentStatus: z.enum(['paid', 'awaiting']).optional(),
  bookingStatus: z.enum(['confirmed', 'reserved', 'completed']).optional(),
})

export const contactUpdateSchema = z.object({ handled: z.boolean() })

export const contactSchema = z.object({
  name: fullName,
  email,
  message: z.string().trim().min(10).max(1000),
})

const list = (v: unknown) => (typeof v === 'string' && v ? v.split(',').filter(Boolean) : [])

/** Query string for GET /api/classes, matching the frontend's URL filters */
export const classQuerySchema = z.object({
  q: z.string().trim().optional(),
  category: z.preprocess(list, z.array(z.enum(CATEGORIES))),
  age: z.enum(['all', '5-8', '9-12', '13-18']).default('all'),
  maxPrice: z.coerce.number().positive().optional(),
  duration: z.preprocess((v) => list(v).map(Number), z.array(z.number().int().positive())),
  mode: z.enum(DELIVERY_MODES).optional(),
  open: z.enum(['1', 'true']).optional(),
  featured: z.enum(['1', 'true']).optional(),
  sort: z.enum(['recommended', 'price-asc', 'price-desc', 'newest']).default('recommended'),
})

const session = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD'),
  spotsLeft: z.number().int().min(0),
})

export const courseSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/, 'Use lowercase letters, numbers and dashes'),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(1),
  category: z.enum(CATEGORIES),
  description: z.string().min(1),
  fullDescription: z.string().min(1),
  image: z.string().min(1),
  imageAlt: z.string().min(1),
  price: z.number().int().min(0),
  minAge: z.number().int().min(0),
  maxAge: z.number().int().min(0),
  duration: z.string().min(1),
  durationWeeks: z.number().int().positive(),
  sessions: z.array(session).default([]),
  deliveryMode: z.enum(DELIVERY_MODES),
  location: z.string().optional(),
  instructor: z.object({ name: z.string().min(1, 'Enter the lecturer’s name'), role: z.string().min(1) }),
  learningOutcomes: z.array(z.string()).default([]),
  requirements: z.array(z.string()).default([]),
  maxSeatsPerBooking: z.number().int().positive().max(MAX_CHILDREN_PER_BOOKING),
  featured: z.boolean().default(false),
  listedAt: z.string(),
})
