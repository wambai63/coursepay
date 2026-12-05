import type { NextFunction, Request, Response } from 'express'
import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'
import { HttpError } from '../lib/errors.js'

export type AuthUser = { id: string; role: 'user' | 'admin' }

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthUser
    }
  }
}

type TokenPayload = { sub: string; role: AuthUser['role'] }

export const signToken = (user: AuthUser) =>
  jwt.sign({ role: user.role } satisfies Omit<TokenPayload, 'sub'>, env.JWT_SECRET, {
    subject: user.id,
    expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'],
  })

function readUser(req: Request): AuthUser | undefined {
  const header = req.headers.authorization
  if (!header?.startsWith('Bearer ')) return undefined
  try {
    const payload = jwt.verify(header.slice(7), env.JWT_SECRET) as TokenPayload
    return { id: payload.sub, role: payload.role }
  } catch {
    throw new HttpError(401, 'Your session has expired. Please sign in again.')
  }
}

/** Rejects the request unless it carries a valid token */
export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const user = readUser(req)
  if (!user) throw new HttpError(401, 'Please sign in to continue.')
  req.user = user
  next()
}

/** Attaches the user if a valid token is present, but lets guests through */
export function optionalAuth(req: Request, _res: Response, next: NextFunction) {
  req.user = readUser(req)
  next()
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  requireAuth(req, res, () => {
    if (req.user?.role !== 'admin') throw new HttpError(403, 'Admins only.')
    next()
  })
}
