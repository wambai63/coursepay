import { Router } from 'express'
import { ContactMessage } from '../models/ContactMessage.js'
import { requireAdmin } from '../middleware/auth.js'
import { contactSchema, contactUpdateSchema } from '../lib/validation.js'
import { notFound } from '../lib/errors.js'

export const contactRouter = Router()

/** POST /api/contact  { name, email, message } */
contactRouter.post('/', async (req, res) => {
  const msg = await ContactMessage.create(contactSchema.parse(req.body))
  res.status(201).json({ id: msg.id })
})

/** GET /api/contact  (admin) */
contactRouter.get('/', requireAdmin, async (_req, res) => {
  res.json(await ContactMessage.find().sort({ createdAt: -1 }).limit(200))
})

/** PATCH /api/contact/:id  (admin)  { handled } — mark a message as dealt with, or as new again */
contactRouter.patch('/:id', requireAdmin, async (req, res) => {
  const { handled } = contactUpdateSchema.parse(req.body)
  const msg = await ContactMessage.findByIdAndUpdate(req.params.id, { handled }, { returnDocument: 'after' })
  if (!msg) throw notFound('Message')
  res.json(msg)
})
