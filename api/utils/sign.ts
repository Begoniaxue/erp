import crypto from 'crypto'
import { authConfig } from '../config/database.js'

export function verifySign(
  method: string,
  path: string,
  timestamp: string,
  nonce: string,
  sign: string,
  body?: string
): boolean {
  const now = Date.now()
  const ts = Number(timestamp)
  if (Math.abs(now - ts) > 5 * 60 * 1000) return false

  const message = `${method.toUpperCase()}${path}${timestamp}${nonce}${body || ''}`
  const expected = crypto
    .createHmac('sha256', authConfig.signSecret)
    .update(message)
    .digest('hex')

  return expected === sign
}
