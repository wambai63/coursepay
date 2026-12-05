/**
 * Loads the class catalogue from the frontend (src/data/classes.ts) into
 * MongoDB and creates the demo account. Safe to run more than once: classes
 * are replaced by id, which also resets their spotsLeft to the catalogue values.
 *
 *   npm run seed
 *
 * Optional: set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD in .env to create
 * (or promote) an admin account.
 */
import bcrypt from 'bcryptjs'
import { classes } from '../../../src/data/classes.ts'
import { env } from '../config/env.js'
import { connectDB, disconnectDB } from '../config/db.js'
import { Course } from '../models/Course.js'
import { User } from '../models/User.js'
import { Order } from '../models/Order.js'
import { ContactMessage } from '../models/ContactMessage.js'

async function upsertUser(input: {
  email: string
  password: string
  name: string
  role: 'user' | 'admin'
  phone?: string
}) {
  const existing = await User.findOne({ email: input.email })
  if (existing) {
    if (existing.role !== input.role) await existing.updateOne({ role: input.role })
    return 'exists'
  }
  await User.create({
    name: input.name,
    email: input.email,
    phone: input.phone,
    accountType: 'parent',
    role: input.role,
    passwordHash: await bcrypt.hash(input.password, 12),
  })
  return 'created'
}

async function main() {
  await connectDB(env.MONGODB_URI)

  // Build indexes (unique email, unique order reference, text search, …)
  await Promise.all([Course.syncIndexes(), User.syncIndexes(), Order.syncIndexes(), ContactMessage.syncIndexes()])

  const ops = classes.map(({ id, ...rest }) => ({
    replaceOne: { filter: { _id: id }, replacement: { _id: id, ...rest }, upsert: true },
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

  const { SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD } = process.env
  if (SEED_ADMIN_EMAIL && SEED_ADMIN_PASSWORD) {
    const admin = await upsertUser({
      email: SEED_ADMIN_EMAIL.toLowerCase(),
      password: SEED_ADMIN_PASSWORD,
      name: 'Course Pay Admin',
      role: 'admin',
    })
    console.log(`Admin account ${SEED_ADMIN_EMAIL}: ${admin}`)
  }

  await disconnectDB()
}

main().catch(async (err) => {
  console.error(err)
  await disconnectDB()
  process.exit(1)
})
