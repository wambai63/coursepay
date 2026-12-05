import type { ErrorRequestHandler, RequestHandler } from 'express'
import mongoose from 'mongoose'
import { ZodError } from 'zod'
import { HttpError } from '../lib/errors.js'

export const notFoundHandler: RequestHandler = (req, res) => {
  res.status(404).json({ error: `No route for ${req.method} ${req.originalUrl}` })
}

/**
 * Every error ends here and is returned as { error, field?, issues? }.
 * Express 5 forwards rejected promises from async handlers automatically.
 */
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof HttpError) {
    res.status(err.status).json({ error: err.message, ...(err.field && { field: err.field }) })
    return
  }
  if (err instanceof ZodError) {
    res.status(400).json({
      error: 'Some details need fixing.',
      issues: err.issues.map((i) => ({ field: i.path.join('.'), message: i.message })),
    })
    return
  }
  if (err instanceof mongoose.Error.ValidationError) {
    res.status(400).json({ error: err.message })
    return
  }
  // Duplicate key, e.g. an email that is already registered
  if (typeof err === 'object' && err && 'code' in err && err.code === 11000) {
    const field = Object.keys((err as { keyValue?: object }).keyValue ?? {})[0]
    res.status(409).json({ error: `That ${field ?? 'value'} is already in use.`, field })
    return
  }
  if (err?.type === 'entity.parse.failed') {
    res.status(400).json({ error: 'The request body is not valid JSON.' })
    return
  }
  console.error(err)
  res.status(500).json({ error: 'Something went wrong on our side. Please try again.' })
}
