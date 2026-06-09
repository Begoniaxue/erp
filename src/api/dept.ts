import request from '@/utils/request'

export function getDeptTree() {
  return request.get('/api/depts')
}

export function getDeptList() {
  return request.get('/api/depts/list')
}

export function getDeptById(id: number) {
  return request.get(`/api/depts/${id}`)
}

export function createDept(data: any) {
  return request.post('/api/depts', data)
}

export function updateDept(id: number, data: any) {
  return request.put(`/api/depts/${id}`, data)
}

export function updateDeptStatus(id: number, status: number) {
  return request.put(`/api/depts/${id}/status`, { status })
}

export function deleteDept(id: number) {
  return request.delete(`/api/depts/${id}`)
}
