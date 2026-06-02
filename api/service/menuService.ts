import * as menuRepo from '../repository/menuRepo.js'
import type { MenuRow } from '../repository/menuRepo.js'

interface MenuTreeNode {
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
  children: MenuTreeNode[]
}

function buildMenuTree(menus: MenuRow[], parentId = 0): MenuTreeNode[] {
  return menus
    .filter(m => m.parent_id === parentId)
    .map(m => ({
      id: m.id,
      parent_id: m.parent_id,
      menu_name: m.menu_name,
      path: m.path,
      component: m.component,
      icon: m.icon,
      permission: m.permission,
      menu_type: m.menu_type,
      sort: m.sort,
      visible: m.visible,
      status: m.status,
      children: buildMenuTree(menus, m.id)
    }))
}

export async function getMenuTree(): Promise<MenuTreeNode[]> {
  const menus = await menuRepo.findAllMenus()
  return buildMenuTree(menus)
}

export async function getMenuById(id: number) {
  return menuRepo.findMenuById(id)
}

export async function getUserMenus(roleKeys: string[]): Promise<MenuTreeNode[]> {
  const menus = await menuRepo.findMenusByRoleKeys(roleKeys)
  return buildMenuTree(menus.filter(m => m.menu_type !== 3))
}

export async function getUserPermissions(roleKeys: string[]): Promise<string[]> {
  const menus = await menuRepo.findMenusByRoleKeys(roleKeys)
  return menus.filter(m => m.permission).map(m => m.permission!)
}

export async function createMenu(data: {
  parent_id: number; menu_name: string; path?: string; component?: string;
  icon?: string; permission?: string; menu_type: number; sort: number; visible: number
}) {
  return menuRepo.createMenu(data)
}

export async function updateMenu(id: number, data: {
  parent_id: number; menu_name: string; path?: string; component?: string;
  icon?: string; permission?: string; menu_type: number; sort: number; visible: number; status: number
}) {
  const menu = await menuRepo.findMenuById(id)
  if (!menu) throw new Error('菜单不存在')
  return menuRepo.updateMenu(id, data)
}

export async function deleteMenu(id: number) {
  const menu = await menuRepo.findMenuById(id)
  if (!menu) throw new Error('菜单不存在')
  return menuRepo.softDeleteMenu(id)
}
