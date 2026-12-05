import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { User, type UserDoc } from '../models/User.js'
import { requireAuth, signToken } from '../middleware/auth.js'
import { HttpError, notFound } from '../lib/errors.js'
import { changePasswordSchema, loginSchema, profileSchema, registerSchema } from '../lib/validation.js'

export const authRouter = Router()

const session = (user: UserDoc) => ({
  token: signToken({ id: user.id, role: user.role }),
  user: user.toJSON(),
})

// Used when the email is unknown, so a failed login takes as long either way
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 12)

/** POST /api/auth/register  { name, email, password, accountType } -> { token, user } */
authRouter.post('/register', async (req, res) => {
  const input = registerSchema.parse(req.body)
  if (await User.exists({ email: input.email })) {
    throw new HttpError(409, 'An account with this email already exists. Try signing in.', 'email')
  }
  const user = await User.create({
    name: input.name,
    email: input.email,
    accountType: input.accountType,
    passwordHash: await bcrypt.hash(input.password, 12),
  })
  res.status(201).json(session(user))
})

/** POST /api/auth/login  { email, password } -> { token, user } */
authRouter.post('/login', async (req, res) => {
  const { email, password } = loginSchema.parse(req.body)
  const user = await User.findOne({ email }).select('+passwordHash')
  const ok = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH)
  if (!user || !ok) throw new HttpError(401, 'That email and password don’t match an account.', 'password')
  res.json(session(user))
})

/** GET /api/auth/me -> user */
authRouter.get('/me', requireAuth, async (req, res) => {
  const user = await User.findById(req.user!.id)
  if (!user) throw notFound('Account')
  res.json(user)
})

/** PATCH /api/auth/me  { name, email, phone?, accountType } -> user */
authRouter.patch('/me', requireAuth, async (req, res) => {
  const changes = profileSchema.parse(req.body)
  if (await User.exists({ email: changes.email, _id: { $ne: req.user!.id } })) {
    throw new HttpError(409, 'Another account already uses that email.', 'email')
  }
  const { phone, ...rest } = changes
  // An empty phone removes the stored number
  const update = phone ? { $set: { ...rest, phone } } : { $set: rest, $unset: { phone: 1 } }
  const user = await User.findByIdAndUpdate(req.user!.id, update, { returnDocument: 'after', runValidators: true })
  if (!user) throw notFound('Account')
  res.json(user)
})

/** POST /api/auth/change-password  { currentPassword, newPassword } -> 204 */
authRouter.post('/change-password', requireAuth, async (req, res) => {
  const { currentPassword, newPassword } = changePasswordSchema.parse(req.body)
  const user = await User.findById(req.user!.id).select('+passwordHash')
  if (!user) throw notFound('Account')
  if (!(await bcrypt.compare(currentPassword, user.passwordHash))) {
    throw new HttpError(400, 'Your current password is incorrect.', 'currentPassword')
  }
  user.passwordHash = await bcrypt.hash(newPassword, 12)
  await user.save()
  res.status(204).end()
})
