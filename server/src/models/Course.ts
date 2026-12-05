import { Schema, model, type InferSchemaType } from 'mongoose'
import { toJSONOptions } from '../lib/toJSON.js'

export const CATEGORIES = ['STEM', 'Arts', 'Sports', 'Languages', 'Music', 'Communication', 'Life Skills'] as const
export const DELIVERY_MODES = ['Online', 'In-person'] as const

// `id` is a real field here (e.g. "sat-am"), so Mongoose's own `id` virtual is turned off
const sessionSchema = new Schema(
  {
    id: { type: String, required: true },
    label: { type: String, required: true },
    startDate: { type: String, required: true }, // ISO date, e.g. 2026-11-14
    spotsLeft: { type: Number, required: true, min: 0 },
  },
  { _id: false, id: false },
)

/**
 * A class in the catalogue. The document _id is the readable slug-style id the
 * frontend already uses (e.g. "coding-for-kids"), so links and carts stay valid.
 * Stored in the "classes" collection.
 */
const courseSchema = new Schema(
  {
    _id: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    title: { type: String, required: true, trim: true },
    category: { type: String, enum: CATEGORIES, required: true, index: true },
    description: { type: String, required: true },
    fullDescription: { type: String, required: true },
    image: { type: String, required: true },
    imageAlt: { type: String, required: true },
    price: { type: Number, required: true, min: 0 }, // whole naira
    minAge: { type: Number, required: true },
    maxAge: { type: Number, required: true },
    duration: { type: String, required: true },
    durationWeeks: { type: Number, required: true },
    sessions: { type: [sessionSchema], default: [] },
    deliveryMode: { type: String, enum: DELIVERY_MODES, required: true },
    location: String,
    // The lecturer who teaches the class
    instructor: {
      type: new Schema({ name: { type: String, required: true }, role: { type: String, required: true } }, { _id: false }),
      required: true,
    },
    learningOutcomes: { type: [String], default: [] },
    requirements: { type: [String], default: [] },
    maxSeatsPerBooking: { type: Number, required: true, min: 1, max: 5 },
    featured: { type: Boolean, default: false },
    listedAt: { type: String, required: true },
  },
  { collection: 'classes', toJSON: toJSONOptions() },
)

courseSchema.index({ title: 'text', description: 'text', category: 'text', 'instructor.name': 'text' })

export type CourseFields = InferSchemaType<typeof courseSchema>
export const Course = model('Course', courseSchema)
