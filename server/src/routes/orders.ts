import { Router } from 'express'
import { randomInt } from 'node:crypto'
import { Course } from '../models/Course.js'
import { Order } from '../models/Order.js'
import { User } from '../models/User.js'
import { optionalAuth, requireAdmin, requireAuth } from '../middleware/auth.js'
import { HttpError, notFound } from '../lib/errors.js'
import { createOrderSchema, orderStatusSchema } from '../lib/validation.js'

export const ordersRouter = Router()

/** A readable reference such as CP-261102-7KQ4 (same format as the frontend) */
function orderReference(date = new Date()) {
  const ymd = date.toISOString().slice(2, 10).replace(/-/g, '')
  const alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
  const rand = Array.from({ length: 4 }, () => alphabet[randomInt(alphabet.length)]).join('')
  return `CP-${ymd}-${rand}`
}

type Reservation = { classId: string; sessionId: string; quantity: number }

/** Atomically take seats; returns false if the session no longer has enough */
async function reserveSeats({ classId, sessionId, quantity }: Reservation) {
  const r = await Course.updateOne(
    { _id: classId, sessions: { $elemMatch: { id: sessionId, spotsLeft: { $gte: quantity } } } },
    { $inc: { 'sessions.$.spotsLeft': -quantity } },
  )
  return r.modifiedCount === 1
}

const releaseSeats = (list: Reservation[]) =>
  Promise.all(
    list.map(({ classId, sessionId, quantity }) =>
      Course.updateOne({ _id: classId, 'sessions.id': sessionId }, { $inc: { 'sessions.$.spotsLeft': quantity } }),
    ),
  )

/**
 * POST /api/orders  — place a booking. Works for guests and signed-in users.
 * Body: { parentName, email, phone, students[], notes?, paymentMethod, items: [{ classId, sessionId?, quantity }] }
 *
 * Prices and titles always come from the database, never from the client.
 * Orders start as payment "awaiting" / booking "reserved" until payment is confirmed.
 */
ordersRouter.post('/', optionalAuth, async (req, res) => {
  const input = createOrderSchema.parse(req.body)

  // Merge duplicate lines (same class + session)
  const lines = new Map<string, { classId: string; sessionId?: string; quantity: number }>()
  for (const item of input.items) {
    const key = `${item.classId}::${item.sessionId ?? ''}`
    const existing = lines.get(key)
    lines.set(key, { ...item, quantity: (existing?.quantity ?? 0) + item.quantity })
  }

  const courses = await Course.find({ _id: { $in: [...new Set(input.items.map((i) => i.classId))] } })
  const byId = new Map(courses.map((c) => [c.id as string, c]))

  const items = [...lines.values()].map((line) => {
    const course = byId.get(line.classId)
    if (!course) throw new HttpError(400, `Class "${line.classId}" no longer exists.`)
    if (line.quantity > course.maxSeatsPerBooking) {
      throw new HttpError(400, `${course.title} allows at most ${course.maxSeatsPerBooking} seats per booking.`)
    }
    const session = line.sessionId ? course.sessions.find((s) => s.id === line.sessionId) : undefined
    if (line.sessionId && !session) throw new HttpError(400, `That session of ${course.title} is no longer offered.`)
    if (!line.sessionId && course.sessions.length) {
      throw new HttpError(400, `Choose a session for ${course.title}.`)
    }
    return {
      classId: course.id as string,
      title: course.title,
      image: course.image,
      sessionId: session?.id,
      sessionLabel: session?.label,
      startDate: session?.startDate,
      quantity: line.quantity,
      unitPrice: course.price,
    }
  })

  // Reserve seats one line at a time; undo earlier lines if a later one is full
  const reserved: Reservation[] = []
  try {
    for (const item of items) {
      if (!item.sessionId) continue
      const r = { classId: item.classId, sessionId: item.sessionId, quantity: item.quantity }
      if (!(await reserveSeats(r))) {
        throw new HttpError(409, `Not enough spots left in ${item.title} (${item.sessionLabel}).`)
      }
      reserved.push(r)
    }

    const order = await Order.create({
      reference: orderReference(),
      userId: req.user?.id,
      parent: { name: input.parentName, email: input.email, phone: input.phone },
      students: input.students,
      notes: input.notes || undefined,
      items,
      total: items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0),
      paymentMethod: input.paymentMethod,
    })
    res.status(201).json(order)
  } catch (err) {
    await releaseSeats(reserved)
    throw err
  }
})

/** GET /api/orders/mine — orders placed while signed in, or with the account's email */
ordersRouter.get('/mine', requireAuth, async (req, res) => {
  const user = await User.findById(req.user!.id)
  if (!user) throw notFound('Account')
  const orders = await Order.find({ $or: [{ userId: user._id }, { 'parent.email': user.email }] }).sort({
    createdAt: -1,
  })
  res.json(orders)
})

/** GET /api/orders/:reference — the owner or an admin */
ordersRouter.get('/:reference', requireAuth, async (req, res) => {
  const order = await Order.findOne({ reference: req.params.reference })
  if (!order) throw notFound('Order')
  if (req.user!.role !== 'admin') {
    const user = await User.findById(req.user!.id)
    const owns = user && (String(order.userId) === user.id || order.parent?.email === user.email)
    if (!owns) throw notFound('Order')
  }
  res.json(order)
})

/** GET /api/orders  (admin) — all orders, newest first. Query: page, limit */
ordersRouter.get('/', requireAdmin, async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1)
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20))
  const [orders, total] = await Promise.all([
    Order.find().sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Order.countDocuments(),
  ])
  res.json({ orders, total, page, limit })
})

/** PATCH /api/orders/:reference/status  (admin)  { paymentStatus?, bookingStatus? } */
ordersRouter.patch('/:reference/status', requireAdmin, async (req, res) => {
  const changes = orderStatusSchema.parse(req.body)
  const order = await Order.findOneAndUpdate({ reference: req.params.reference }, changes, { returnDocument: 'after', runValidators: true })
  if (!order) throw notFound('Order')
  res.json(order)
})
