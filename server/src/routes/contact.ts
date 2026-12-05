import { Router } from 'express'
import { ContactMessage } from '../models/ContactMessage.js'
import { requireAdmin } from '../middleware/auth.js'
import { contactSchema } from '../lib/validation.js'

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
