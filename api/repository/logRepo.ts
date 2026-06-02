import { query, queryOne, insert } from '../db.js'

export interface OperationLogRow {
  id: number
  user_id: number | null
  module: string | null
  action: string | null
  method: string | null
  url: string | null
  ip: string | null
  params: any
  status: number
  is_deleted: number
  created_at: string
}

export async function findOperationLogs(params: {
  page: number; pageSize: number; module?: string; startTime?: string; endTime?: string; keyword?: string
}): Promise<{ list: OperationLogRow[]; total: number }> {
  const { page, pageSize, module, startTime, endTime, keyword } = params
  let where = 'WHERE l.is_deleted = 0'
  const values: any[] = []

  if (module) {
    where += ' AND l.module = ?'
    values.push(module)
  }
  if (startTime) {
    where += ' AND l.created_at >= ?'
    values.push(startTime)
  }
  if (endTime) {
    where += ' AND l.created_at <= ?'
    values.push(endTime)
  }
  if (keyword) {
    where += ' AND (u.username LIKE ? OR l.url LIKE ?)'
    values.push(`%${keyword}%`, `%${keyword}%`)
  }

  const countRow = await queryOne<any>(
    `SELECT COUNT(*) as total FROM sys_operation_log l LEFT JOIN sys_user u ON l.user_id = u.id ${where}`,
    values
  )
  const total = countRow?.total || 0

  const offset = (page - 1) * pageSize
  const list = await query<OperationLogRow>(
    `SELECT l.*, u.username FROM sys_operation_log l LEFT JOIN sys_user u ON l.user_id = u.id ${where} ORDER BY l.created_at DESC LIMIT ? OFFSET ?`,
    [...values, pageSize, offset]
  )

  return { list, total }
}

export interface LoginLogRow {
  id: number
  username: string | null
  ip: string | null
  location: string | null
  browser: string | null
  os: string | null
  status: number
  message: string | null
  login_time: string
}

export async function findLoginLogs(params: {
  page: number; pageSize: number; username?: string; status?: number; startTime?: string; endTime?: string
}): Promise<{ list: LoginLogRow[]; total: number }> {
  const { page, pageSize, username, status, startTime, endTime } = params
  let where = 'WHERE 1=1'
  const values: any[] = []

  if (username) {
    where += ' AND username LIKE ?'
    values.push(`%${username}%`)
  }
  if (status !== undefined && status !== null) {
    where += ' AND status = ?'
    values.push(status)
  }
  if (startTime) {
    where += ' AND login_time >= ?'
    values.push(startTime)
  }
  if (endTime) {
    where += ' AND login_time <= ?'
    values.push(endTime)
  }

  const countRow = await queryOne<any>(`SELECT COUNT(*) as total FROM sys_login_log ${where}`, values)
  const total = countRow?.total || 0

  const offset = (page - 1) * pageSize
  const list = await query<LoginLogRow>(
    `SELECT * FROM sys_login_log ${where} ORDER BY login_time DESC LIMIT ? OFFSET ?`,
    [...values, pageSize, offset]
  )

  return { list, total }
}

export async function createLoginLog(data: {
  username: string; ip: string; browser: string; os: string; status: number; message: string
}): Promise<number> {
  return insert(
    'INSERT INTO sys_login_log (username, ip, browser, os, status, message) VALUES (?, ?, ?, ?, ?, ?)',
    [data.username, data.ip, data.browser, data.os, data.status, data.message]
  )
}

export async function countTodayOperations(): Promise<number> {
  const row = await queryOne<any>(
    "SELECT COUNT(*) as count FROM sys_operation_log WHERE DATE(created_at) = CURDATE()"
  )
  return row?.count || 0
}

export async function countTodayLogins(): Promise<number> {
  const row = await queryOne<any>(
    "SELECT COUNT(*) as count FROM sys_login_log WHERE DATE(login_time) = CURDATE() AND status = 1"
  )
  return row?.count || 0
}
