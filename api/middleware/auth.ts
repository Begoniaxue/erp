import jwt from 'jsonwebtoken'
import { type Request, type Response, type NextFunction } from 'express'
import { authConfig } from '../config/database.js'
import { unauthorized } from '../utils/response.js'

export interface JwtPayload {
  userId: number
  username: string
  roles: string[]
}

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload
    }
  }
}

export function generateToken(payload: JwtPayload): string {
  return jwt.sign(payload, authConfig.jwtSecret, { expiresIn: authConfig.jwtExpiresIn as any })
}

export function verifyToken(token: string): JwtPayload | null {
  try {
    return jwt.verify(token, authConfig.jwtSecret) as JwtPayload
  } catch {
    return null
  }
}

export function authMiddleware(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    unauthorized(res)
    return
  }

  const token = authHeader.substring(7)
  const payload = verifyToken(token)
  if (!payload) {
    unauthorized(res, 'Token 已过期，请重新登录')
    return
  }

  req.user = payload
  next()
}
