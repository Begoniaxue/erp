import { query, queryOne, insert, update } from '../db.js'

export interface MenuRow {
  id: number
  parent_id: number
  menu_name: string
  path: string | null
  component: string | null
  icon: string | null
  permission: string | null
  menu_type: number
  sort: number
  visible: number
  status: number
  is_deleted: number
  created_at: string
  updated_at: string
}

export async function findAllMenus(): Promise<MenuRow[]> {
  return query<MenuRow>('SELECT * FROM sys_menu WHERE is_deleted = 0 ORDER BY sort ASC')
}

export async function findMenuById(id: number): Promise<MenuRow | null> {
  return queryOne<MenuRow>('SELECT * FROM sys_menu WHERE id = ? AND is_deleted = 0', [id])
}

export async function findMenusByRoleKeys(roleKeys: string[]): Promise<MenuRow[]> {
  if (roleKeys.length === 0) return []
  if (roleKeys.includes('super_admin')) {
    return findAllMenus()
  }
  const placeholders = roleKeys.map(() => '?').join(',')
  return query<MenuRow>(
    `SELECT DISTINCT m.* FROM sys_menu m
     INNER JOIN sys_role_menu rm ON m.id = rm.menu_id
     INNER JOIN sys_role r ON rm.role_id = r.id
     WHERE r.role_key IN (${placeholders}) AND m.status = 1 AND m.is_deleted = 0
     ORDER BY m.sort ASC`,
    roleKeys
  )
}

export async function createMenu(data: {
  parent_id: number; menu_name: string; path?: string; component?: string;
  icon?: string; permission?: string; menu_type: number; sort: number; visible: number
}): Promise<number> {
  return insert(
    'INSERT INTO sys_menu (parent_id, menu_name, path, component, icon, permission, menu_type, sort, visible, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)',
    [data.parent_id, data.menu_name, data.path || null, data.component || null, data.icon || null, data.permission || null, data.menu_type, data.sort, data.visible]
  )
}

export async function updateMenu(id: number, data: {
  parent_id: number; menu_name: string; path?: string; component?: string;
  icon?: string; permission?: string; menu_type: number; sort: number; visible: number; status: number
}): Promise<number> {
  return update(
    'UPDATE sys_menu SET parent_id = ?, menu_name = ?, path = ?, component = ?, icon = ?, permission = ?, menu_type = ?, sort = ?, visible = ?, status = ? WHERE id = ?',
    [data.parent_id, data.menu_name, data.path || null, data.component || null, data.icon || null, data.permission || null, data.menu_type, data.sort, data.visible, data.status, id]
  )
}

export async function softDeleteMenu(id: number): Promise<number> {
  return update('UPDATE sys_menu SET is_deleted = 1 WHERE id = ?', [id])
}
