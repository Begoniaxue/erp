import request from '@/utils/request'

export function getRoleList() {
  return request.get('/api/roles')
}

export function getRoleById(id: number) {
  return request.get(`/api/roles/${id}`)
}

export function createRole(data: { role_name: string; role_key: string; sort: number }) {
  return request.post('/api/roles', data)
}

export function updateRole(id: number, data: { role_name: string; role_key: string; sort: number; status: number }) {
  return request.put(`/api/roles/${id}`, data)
}

export function deleteRole(id: number) {
  return request.delete(`/api/roles/${id}`)
}

export function assignRoleMenus(id: number, menuIds: number[]) {
  return request.put(`/api/roles/${id}/menus`, { menuIds })
}
