import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import mongoose from 'mongoose'
import { rateLimit } from 'express-rate-limit'
import { env } from './config/env.js'
import { authRouter } from './routes/auth.js'
import { classesRouter } from './routes/classes.js'
import { ordersRouter } from './routes/orders.js'
import { contactRouter } from './routes/contact.js'
import { errorHandler, notFoundHandler } from './middleware/error.js'

export function createApp() {
  const app = express()

  app.set('trust proxy', 1)
  app.use(helmet())
  app.use(cors({ origin: env.corsOrigins }))
  app.use(express.json({ limit: '100kb' }))
  if (env.NODE_ENV !== 'test') app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'))

  // Slow down password guessing and spam
  const strict = rateLimit({ windowMs: 15 * 60_000, limit: 30, standardHeaders: 'draft-8', legacyHeaders: false })

  app.get('/api/health', (_req, res) => {
    const dbUp = mongoose.connection.readyState === 1
    res.status(dbUp ? 200 : 503).json({ status: dbUp ? 'ok' : 'degraded', database: dbUp ? 'connected' : 'down' })
  })

  app.use('/api/auth/login', strict)
  app.use('/api/auth/register', strict)
  app.use('/api/auth', authRouter)
  app.use('/api/classes', classesRouter)
  app.use('/api/orders', ordersRouter)
  app.use('/api/contact', strict, contactRouter)

  app.use(notFoundHandler)
  app.use(errorHandler)
  return app
}
