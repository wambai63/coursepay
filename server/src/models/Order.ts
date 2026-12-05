import { Schema, model, type InferSchemaType } from 'mongoose'
import { toJSONOptions } from '../lib/toJSON.js'

const orderItemSchema = new Schema(
  {
    classId: { type: String, required: true, ref: 'Course' },
    title: { type: String, required: true },
    image: { type: String, required: true },
    sessionId: String,
    sessionLabel: String,
    startDate: String,
    quantity: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true, min: 0 },
  },
  { _id: false },
)

const orderSchema = new Schema(
  {
    reference: { type: String, required: true, unique: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    parent: {
      name: { type: String, required: true },
      email: { type: String, required: true, lowercase: true, index: true },
      phone: { type: String, required: true },
    },
    students: [{ _id: false, name: { type: String, required: true }, age: { type: Number, required: true } }],
    notes: String,
    items: { type: [orderItemSchema], required: true },
    total: { type: Number, required: true, min: 0 },
    paymentMethod: { type: String, enum: ['card', 'transfer'], required: true },
    paymentStatus: { type: String, enum: ['paid', 'awaiting'], default: 'awaiting' },
    bookingStatus: { type: String, enum: ['confirmed', 'reserved', 'completed'], default: 'reserved' },
  },
  {
    timestamps: true,
    toJSON: toJSONOptions(['updatedAt']),
  },
)

export type OrderFields = InferSchemaType<typeof orderSchema>
export const Order = model('Order', orderSchema)
