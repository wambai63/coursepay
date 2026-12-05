import { Schema, model, type InferSchemaType, type HydratedDocument } from 'mongoose'
import { toJSONOptions } from '../lib/toJSON.js'

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, trim: true },
    accountType: { type: String, enum: ['parent', 'student'], default: 'parent' },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    // Never returned by queries unless asked for with .select('+passwordHash')
    passwordHash: { type: String, required: true, select: false },
  },
  {
    timestamps: true,
    toJSON: toJSONOptions(['passwordHash', 'updatedAt']),
  },
)

export type UserFields = InferSchemaType<typeof userSchema>
export type UserDoc = HydratedDocument<UserFields>
export const User = model('User', userSchema)
