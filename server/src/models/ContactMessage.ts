import { Schema, model } from 'mongoose'
import { toJSONOptions } from '../lib/toJSON.js'

const contactMessageSchema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, lowercase: true },
    message: { type: String, required: true, maxlength: 1000 },
    handled: { type: Boolean, default: false },
  },
  { timestamps: true, toJSON: toJSONOptions(['updatedAt']) },
)

export const ContactMessage = model('ContactMessage', contactMessageSchema)
