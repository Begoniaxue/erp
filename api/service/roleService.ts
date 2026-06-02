import * as roleRepo from '../repository/roleRepo.js'

export async function getRoleList() {
  return roleRepo.findAllRoles()
}

export async function getRoleById(id: number) {
  const role = await roleRepo.findRoleById(id)
  if (!role) throw new Error('角色不存在')
  const menuIds = await roleRepo.findRoleMenus(id)
  return { ...role, menuIds }
}

export async function createRole(roleName: string, roleKey: string, sort: number) {
  const existing = await roleRepo.findRoleByKey(roleKey)
  if (existing) throw new Error('角色标识已存在')
  return roleRepo.createRole(roleName, roleKey, sort)
}

export async function updateRole(id: number, roleName: string, roleKey: string, sort: number, status: number) {
  const role = await roleRepo.findRoleById(id)
  if (!role) throw new Error('角色不存在')
  return roleRepo.updateRole(id, roleName, roleKey, sort, status)
}

export async function deleteRole(id: number) {
  const role = await roleRepo.findRoleById(id)
  if (!role) throw new Error('角色不存在')
  if (role.role_key === 'super_admin') throw new Error('不能删除超级管理员角色')
  return roleRepo.softDeleteRole(id)
}

export async function assignRoleMenus(roleId: number, menuIds: number[]) {
  const role = await roleRepo.findRoleById(roleId)
  if (!role) throw new Error('角色不存在')
  return roleRepo.assignRoleMenus(roleId, menuIds)
}
