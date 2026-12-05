import { z } from 'zod'
import { MAX_CHILDREN_PER_BOOKING } from './booking'

const nigerianPhone = /^(\+?234|0)[789][01]\d{8}$/

const phone = z
  .string()
  .trim()
  .min(1, 'Enter a phone number')
  .refine((v) => nigerianPhone.test(v.replace(/[\s-]/g, '')), 'Enter a Nigerian phone number, e.g. 0803 123 4567')

const email = z.string().trim().min(1, 'Enter your email address').email('Enter a valid email address, e.g. name@example.com')

const fullName = z
  .string()
  .trim()
  .min(2, 'Enter a full name')
  .max(80, 'Keep the name under 80 characters')

export const signInSchema = z.object({
  email,
  password: z.string().min(1, 'Enter your password'),
  remember: z.boolean(),
})
export type SignInValues = z.infer<typeof signInSchema>

export const registerSchema = z
  .object({
    name: fullName,
    email,
    password: z
      .string()
      .min(8, 'Use at least 8 characters')
      .regex(/[A-Za-z]/, 'Include at least one letter')
      .regex(/\d/, 'Include at least one number'),
    confirmPassword: z.string().min(1, 'Confirm your password'),
    accountType: z.enum(['parent', 'student']),
  })
  .refine((v) => v.password === v.confirmPassword, {
    path: ['confirmPassword'],
    message: 'The passwords don’t match',
  })
export type RegisterValues = z.infer<typeof registerSchema>

export const forgotSchema = z.object({ email })
export type ForgotValues = z.infer<typeof forgotSchema>

export const studentSchema = z.object({
  name: fullName,
  age: z
    .number({ error: 'Enter an age' })
    .int('Enter a whole number')
    .min(3, 'Students must be at least 3')
    .max(18, 'Students must be 18 or younger'),
})

export const checkoutDetailsSchema = z.object({
  parentName: fullName,
  email,
  phone,
  students: z
    .array(studentSchema)
    .min(1, 'Add at least one student')
    .max(MAX_CHILDREN_PER_BOOKING, `You can book for up to ${MAX_CHILDREN_PER_BOOKING} children at a time`),
  notes: z.string().trim().max(500, 'Keep notes under 500 characters'),
})
export type CheckoutDetailsValues = z.infer<typeof checkoutDetailsSchema>

export const profileSchema = z.object({
  name: fullName,
  email,
  phone: z
    .string()
    .trim()
    .refine((v) => v === '' || nigerianPhone.test(v.replace(/[\s-]/g, '')), 'Enter a Nigerian phone number, e.g. 0803 123 4567'),
  accountType: z.enum(['parent', 'student']),
})
export type ProfileValues = z.infer<typeof profileSchema>

export const contactSchema = z.object({
  name: fullName,
  email,
  message: z.string().trim().min(10, 'Tell us a little more (at least 10 characters)').max(1000, 'Keep it under 1,000 characters'),
})
export type ContactValues = z.infer<typeof contactSchema>
