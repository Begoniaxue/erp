import { type Request, type Response, type NextFunction } from 'express'
import { insert } from '../db.js'

export function operationLogMiddleware(req: Request, res: Response, next: NextFunction): void {
  const originalEnd = res.end
  const chunks: Buffer[] = []

  res.end = function (this: Response, chunk?: any, ...args: any[]): Response {
    if (chunk) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
    }
    return originalEnd.apply(this, [chunk, ...args] as any)
  } as any

  res.on('finish', () => {
    if (req.user && req.method !== 'GET') {
      const module = req.path.split('/')[2] || 'unknown'
      const action = req.method.toLowerCase()

      let params = null
      if (req.body && Object.keys(req.body).length > 0) {
        const { password, ...rest } = req.body
        params = rest
      }

      insert(
        `INSERT INTO sys_operation_log (user_id, module, action, method, url, ip, params, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [req.user.userId, module, action, req.method, req.originalUrl, req.ip, params ? JSON.stringify(params) : null, 1]
      ).catch(() => {})
    }
  })

  next()
}
