import request from '@/utils/request'

export function getMenuTree() {
  return request.get('/api/menus')
}

export function getMenuById(id: number) {
  return request.get(`/api/menus/${id}`)
}

export function createMenu(data: any) {
  return request.post('/api/menus', data)
}

export function updateMenu(id: number, data: any) {
  return request.put(`/api/menus/${id}`, data)
}

export function deleteMenu(id: number) {
  return request.delete(`/api/menus/${id}`)
}
