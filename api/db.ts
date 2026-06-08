import { dbConfig } from './config/database.js'
import mysql from 'mysql2/promise'

let pool: mysql.Pool | null = null

export function getPool(): mysql.Pool {
  if (!pool) {
    pool = mysql.createPool({
      host: dbConfig.host,
      port: dbConfig.port,
      user: dbConfig.user,
      password: dbConfig.password,
      database: dbConfig.database,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    })
  }
  return pool
}

function cleanParams(params?: any[]): any[] | undefined {
  if (!params) return params
  return params.map(p => (p === undefined ? null : p))
}

export async function query<T = any>(sql: string, params?: any[]): Promise<T[]> {
  const p = getPool()
  const [rows] = await p.execute(sql, cleanParams(params))
  return rows as T[]
}

export async function queryOne<T = any>(sql: string, params?: any[]): Promise<T | null> {
  const rows = await query<T>(sql, params)
  return rows.length > 0 ? rows[0] : null
}

export async function insert(sql: string, params?: any[]): Promise<number> {
  const p = getPool()
  const [result] = await p.execute(sql, cleanParams(params))
  return (result as any).insertId
}

export async function update(sql: string, params?: any[]): Promise<number> {
  const p = getPool()
  const [result] = await p.execute(sql, cleanParams(params))
  return (result as any).affectedRows
}

export async function remove(sql: string, params?: any[]): Promise<number> {
  const p = getPool()
  const [result] = await p.execute(sql, cleanParams(params))
  return (result as any).affectedRows
}
