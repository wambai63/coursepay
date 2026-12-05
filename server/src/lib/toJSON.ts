/**
 * Shared toJSON options: expose `id` instead of `_id`, drop `__v`, and strip
 * any fields listed in `hidden`. Keeps API responses in the shape the
 * frontend's types expect.
 */
export const toJSONOptions = (hidden: string[] = []) => ({
  virtuals: false,
  versionKey: false,
  transform: (_doc: unknown, ret: Record<string, unknown>) => {
    ret.id = String(ret._id)
    delete ret._id
    for (const key of hidden) delete ret[key]
    return ret
  },
})
