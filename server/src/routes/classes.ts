import { Router } from 'express'
import type { QueryFilter, PipelineStage } from 'mongoose'
import { Course, type CourseFields } from '../models/Course.js'
import { Order } from '../models/Order.js'
import { requireAdmin } from '../middleware/auth.js'
import { HttpError, notFound } from '../lib/errors.js'
import { classQuerySchema, courseSchema } from '../lib/validation.js'

export const classesRouter = Router()

const AGE_BANDS = { all: [0, 99], '5-8': [5, 8], '9-12': [9, 12], '13-18': [13, 18] } as const
const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Turn the aggregation output (with _id) into the same shape as toJSON */
const shape = ({ _id, __v: _v, ...rest }: Record<string, unknown>) => ({ id: _id, ...rest })

/**
 * Students enrolled per class: the seats booked across all orders.
 * Worked out from the orders each time, so it never drifts out of date.
 */
async function enrolmentCounts(classIds: string[]) {
  const rows = await Order.aggregate<{ _id: string; count: number }>([
    { $unwind: '$items' },
    { $match: { 'items.classId': { $in: classIds } } },
    { $group: { _id: '$items.classId', count: { $sum: '$items.quantity' } } },
  ])
  return new Map(rows.map((r) => [r._id, r.count]))
}

/**
 * GET /api/classes
 * Query: q, category=STEM,Arts, age=5-8|9-12|13-18, maxPrice, duration=6,8,
 *        mode=Online|In-person, open=1, featured=1,
 *        sort=recommended|price-asc|price-desc|newest
 */
classesRouter.get('/', async (req, res) => {
  const f = classQuerySchema.parse(req.query)
  const match: QueryFilter<CourseFields> = {}
  const and: QueryFilter<CourseFields>[] = []

  // Every word must appear in the title, category, description or instructor
  for (const word of f.q?.split(/\s+/).filter(Boolean) ?? []) {
    const re = new RegExp(escapeRegex(word), 'i')
    and.push({ $or: [{ title: re }, { category: re }, { description: re }, { 'instructor.name': re }] })
  }
  if (f.category.length) match.category = { $in: f.category }
  if (f.age !== 'all') {
    const [min, max] = AGE_BANDS[f.age]
    match.minAge = { $lte: max }
    match.maxAge = { $gte: min }
  }
  if (f.maxPrice) match.price = { $lte: f.maxPrice }
  if (f.duration.length) match.durationWeeks = { $in: f.duration }
  if (f.mode) match.deliveryMode = f.mode
  if (f.open) match.sessions = { $elemMatch: { spotsLeft: { $gt: 0 } } }
  if (f.featured) match.featured = true
  if (and.length) match.$and = and

  const sort: Record<string, 1 | -1> =
    f.sort === 'price-asc'
      ? { price: 1, _id: 1 }
      : f.sort === 'price-desc'
        ? { price: -1, _id: 1 }
        : f.sort === 'newest'
          ? { listedAt: -1, _id: 1 }
          : { featured: -1, hasSessions: -1, _id: 1 }

  const pipeline: PipelineStage[] = [
    { $match: match },
    { $addFields: { hasSessions: { $gt: [{ $size: '$sessions' }, 0] } } },
    { $sort: sort },
    { $project: { hasSessions: 0, __v: 0 } },
  ]
  const results = await Course.aggregate(pipeline)
  const enrolled = await enrolmentCounts(results.map((c) => c._id as string))
  res.json(results.map((c) => ({ ...shape(c), enrolledCount: enrolled.get(c._id) ?? 0 })))
})

/** GET /api/classes/:idOrSlug */
classesRouter.get('/:idOrSlug', async (req, res) => {
  const { idOrSlug } = req.params
  const course = await Course.findOne({ $or: [{ _id: idOrSlug }, { slug: idOrSlug }] })
  if (!course) throw notFound('Class')
  const enrolled = await enrolmentCounts([course.id as string])
  res.json({ ...course.toJSON(), enrolledCount: enrolled.get(course.id as string) ?? 0 })
})

/** POST /api/classes  (admin) */
classesRouter.post('/', requireAdmin, async (req, res) => {
  const { id, ...data } = courseSchema.parse(req.body)
  const course = await Course.create({ _id: id, ...data })
  res.status(201).json(course)
})

/** PUT /api/classes/:id  (admin) — replaces the class */
classesRouter.put('/:id', requireAdmin, async (req, res) => {
  const { id: _ignored, ...data } = courseSchema.parse({ ...req.body, id: req.params.id })
  const course = await Course.findOneAndReplace({ _id: req.params.id }, { _id: req.params.id, ...data }, { returnDocument: 'after', runValidators: true })
  if (!course) throw notFound('Class')
  res.json(course)
})

/** DELETE /api/classes/:id  (admin) */
classesRouter.delete('/:id', requireAdmin, async (req, res) => {
  // Keep order history intact: a class with bookings can't be removed
  if (await Order.exists({ 'items.classId': req.params.id })) {
    throw new HttpError(409, 'This class has bookings, so it can’t be deleted. Remove its sessions instead.')
  }
  const result = await Course.deleteOne({ _id: req.params.id })
  if (!result.deletedCount) throw notFound('Class')
  res.status(204).end()
})
