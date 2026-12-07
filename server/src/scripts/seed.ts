/**
 * Loads the class catalogue from the frontend (src/data/classes.ts) into
 * MongoDB and creates the demo account. Safe to run more than once: classes
 * are replaced by id; each session keeps its current spotsLeft (new sessions
 * start with the catalogue value).
 *
 *   npm run seed
 *
 * Optional: set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD in .env to create an
 * admin account (or promote an existing one). Its password is set from .env
 * every time the seed runs.
 */
import bcrypt from 'bcryptjs'
import { classes } from '../../../src/data/classes.ts'
import { env } from '../config/env.js'
import { connectDB, disconnectDB } from '../config/db.js'
import { Course } from '../models/Course.js'
import { User } from '../models/User.js'
import { Order } from '../models/Order.js'
import { ContactMessage } from '../models/ContactMessage.js'

/**
 * Create the account, or bring an existing one in line with these details.
 * The password is always (re)set, so the credentials printed below always work,
 * even if the email was registered earlier with a different password.
 */
async function upsertUser(input: {
  email: string
  password: string
  name: string
  role: 'user' | 'admin'
  phone?: string
}) {
  const passwordHash = await bcrypt.hash(input.password, 12)
  const existing = await User.findOne({ email: input.email })
  if (existing) {
    await existing.updateOne({ role: input.role, passwordHash })
    return 'already existed: role and password updated'
  }
  await User.create({
    name: input.name,
    email: input.email,
    phone: input.phone,
    accountType: 'parent',
    role: input.role,
    passwordHash,
  })
  return 'created'
}

async function main() {
  await connectDB(env.MONGODB_URI)

  // Build indexes (unique email, unique order reference, text search, …)
  await Promise.all([Course.syncIndexes(), User.syncIndexes(), Order.syncIndexes(), ContactMessage.syncIndexes()])

  // Keep the live "spots left" for sessions that already exist, so re-seeding
  // to update class details never gives away seats that were already booked
  const existing = await Course.find({}, { sessions: 1 }).lean()
  const liveSpots = new Map(
    existing.flatMap((c) => c.sessions.map((s) => [`${c._id}::${s.id}`, s.spotsLeft] as const)),
  )
  const ops = classes.map(({ id, sessions, ...rest }) => ({
    replaceOne: {
      filter: { _id: id },
      replacement: {
        _id: id,
        ...rest,
        sessions: sessions.map((s) => ({ ...s, spotsLeft: liveSpots.get(`${id}::${s.id}`) ?? s.spotsLeft })),
      },
      upsert: true,
    },
  }))
  const result = await Course.bulkWrite(ops)
  console.log(`Classes: ${result.upsertedCount} added, ${result.modifiedCount} updated (${classes.length} total)`)

  const demo = await upsertUser({
    email: 'demo@coursepay.ng',
    password: 'demo1234',
    name: 'Amaka Johnson',
    phone: '0803 123 4567',
    role: 'user',
  })
  console.log(`Demo account demo@coursepay.ng / demo1234: ${demo}`)

  // Trim stray spaces, which are easy to leave in .env and would make the login fail
  const adminEmail = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase()
  const adminPassword = process.env.SEED_ADMIN_PASSWORD?.trim()
  if (adminEmail && adminPassword) {
    if (adminPassword.length < 8) {
      console.warn('Admin account skipped: SEED_ADMIN_PASSWORD must be at least 8 characters.')
    } else {
      const admin = await upsertUser({ email: adminEmail, password: adminPassword, name: 'Course Pay Admin', role: 'admin' })
      console.log(`Admin account ${adminEmail}: ${admin}. Sign in with the password from SEED_ADMIN_PASSWORD.`)
    }
  } else {
    console.log('No admin account: set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD in .env, then run the seed again.')
  }

  await disconnectDB()
}

main().catch(async (err) => {
  console.error(err)
  await disconnectDB()
  process.exit(1)
})
