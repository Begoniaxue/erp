import { query, queryOne, insert, update } from '../db.js'

export interface UserRow {
  id: number
  username: string
  password: string
  salt: string
  email: string | null
  phone: string | null
  status: number
  is_deleted: number
  created_at: string
  updated_at: string
}

export async function findUserByUsername(username: string): Promise<UserRow | null> {
  return queryOne<UserRow>('SELECT * FROM sys_user WHERE username = ? AND is_deleted = 0', [username])
}

export async function findUserById(id: number): Promise<UserRow | null> {
  return queryOne<UserRow>('SELECT * FROM sys_user WHERE id = ? AND is_deleted = 0', [id])
}

export async function createUser(username: string, password: string, salt: string, email?: string, phone?: string): Promise<number> {
  return insert(
    'INSERT INTO sys_user (username, password, salt, email, phone, status) VALUES (?, ?, ?, ?, ?, 1)',
    [username, password, salt, email || null, phone || null]
  )
}

export async function updateUserStatus(id: number, status: number): Promise<number> {
  return update('UPDATE sys_user SET status = ? WHERE id = ?', [status, id])
}

export async function updateUserPassword(id: number, password: string, salt: string): Promise<number> {
  return update('UPDATE sys_user SET password = ?, salt = ? WHERE id = ?', [password, salt, id])
}

export async function softDeleteUser(id: number): Promise<number> {
  return update('UPDATE sys_user SET is_deleted = 1 WHERE id = ?', [id])
}

export async function findUserRoles(userId: number): Promise<string[]> {
  const rows: any[] = await query(
    'SELECT r.role_key FROM sys_role r INNER JOIN sys_user_role ur ON r.id = ur.role_id WHERE ur.user_id = ? AND r.status = 1',
    [userId]
  )
  return rows.map(r => r.role_key)
}

export async function assignUserRoles(userId: number, roleIds: number[]): Promise<void> {
  await update('DELETE FROM sys_user_role WHERE user_id = ?', [userId])
  for (const roleId of roleIds) {
    await insert('INSERT IGNORE INTO sys_user_role (user_id, role_id) VALUES (?, ?)', [userId, roleId])
  }
}
