import { query, queryOne, insert, update } from '../db.js'

export interface RoleRow {
  id: number
  role_name: string
  role_key: string
  sort: number
  status: number
  is_deleted: number
  created_at: string
  updated_at: string
}

export async function findAllRoles(): Promise<RoleRow[]> {
  return query<RoleRow>('SELECT * FROM sys_role WHERE is_deleted = 0 ORDER BY sort ASC')
}

export async function findRoleById(id: number): Promise<RoleRow | null> {
  return queryOne<RoleRow>('SELECT * FROM sys_role WHERE id = ? AND is_deleted = 0', [id])
}

export async function findRoleByKey(roleKey: string): Promise<RoleRow | null> {
  return queryOne<RoleRow>('SELECT * FROM sys_role WHERE role_key = ? AND is_deleted = 0', [roleKey])
}

export async function createRole(roleName: string, roleKey: string, sort: number): Promise<number> {
  return insert('INSERT INTO sys_role (role_name, role_key, sort, status) VALUES (?, ?, ?, 1)', [roleName, roleKey, sort])
}

export async function updateRole(id: number, roleName: string, roleKey: string, sort: number, status: number): Promise<number> {
  return update('UPDATE sys_role SET role_name = ?, role_key = ?, sort = ?, status = ? WHERE id = ?', [roleName, roleKey, sort, status, id])
}

export async function softDeleteRole(id: number): Promise<number> {
  return update('UPDATE sys_role SET is_deleted = 1 WHERE id = ?', [id])
}

export async function findRoleMenus(roleId: number): Promise<number[]> {
  const rows: any[] = await query('SELECT menu_id FROM sys_role_menu WHERE role_id = ?', [roleId])
  return rows.map(r => r.menu_id)
}

export async function assignRoleMenus(roleId: number, menuIds: number[]): Promise<void> {
  await update('DELETE FROM sys_role_menu WHERE role_id = ?', [roleId])
  for (const menuId of menuIds) {
    await insert('INSERT IGNORE INTO sys_role_menu (role_id, menu_id) VALUES (?, ?)', [roleId, menuId])
  }
}
