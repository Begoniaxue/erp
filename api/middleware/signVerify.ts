import { type Request, type Response, type NextFunction } from 'express'
import { verifySign } from '../utils/sign.js'
import { fail } from '../utils/response.js'

export function signVerifyMiddleware(req: Request, res: Response, next: NextFunction): void {
  const timestamp = req.headers['x-timestamp'] as string
  const nonce = req.headers['x-nonce'] as string
  const sign = req.headers['x-sign'] as string

  if (!timestamp || !nonce || !sign) {
    next()
    return
  }

  let bodyStr = ''
  if (req.body && Object.keys(req.body).length > 0) {
    bodyStr = JSON.stringify(req.body)
  }

  const fullPath = req.originalUrl.split('?')[0]
  const valid = verifySign(req.method, fullPath, timestamp, nonce, sign, bodyStr)
  if (!valid) {
    fail(res, '签名校验失败', -2, 401)
    return
  }

  next()
}
