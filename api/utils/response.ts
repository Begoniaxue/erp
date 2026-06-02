import { type Response } from 'express'

export interface ApiResponse<T = any> {
  code: number
  message: string
  data: T
}

export interface PageResult<T = any> {
  list: T[]
  total: number
  page: number
  pageSize: number
}

export function success<T>(res: Response, data: T, message = '操作成功'): Response {
  return res.json({ code: 0, message, data })
}

export function fail(res: Response, message = '操作失败', code = -1, status = 400): Response {
  return res.status(status).json({ code, message, data: null })
}

export function unauthorized(res: Response, message = '未授权，请重新登录'): Response {
  return res.status(401).json({ code: 401, message, data: null })
}

export function forbidden(res: Response, message = '没有权限访问'): Response {
  return res.status(403).json({ code: 403, message, data: null })
}

export function pageSuccess<T>(res: Response, list: T[], total: number, page: number, pageSize: number): Response {
  return res.json({
    code: 0,
    message: '操作成功',
    data: { list, total, page, pageSize }
  })
}
