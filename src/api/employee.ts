import request from '@/utils/request'

export function getEmployeeList(params: any) {
  return request.get('/api/employees', { params })
}

export function getEmployeeById(id: number) {
  return request.get(`/api/employees/${id}`)
}

export function createEmployee(data: any) {
  return request.post('/api/employees', data)
}

export function updateEmployee(id: number, data: any) {
  return request.put(`/api/employees/${id}`, data)
}

export function updateEmployeeStatus(id: number, status: number) {
  return request.put(`/api/employees/${id}/status`, { status })
}

export function deleteEmployee(id: number) {
  return request.delete(`/api/employees/${id}`)
}

export function importEmployees(file: File) {
  const formData = new FormData()
  formData.append('file', file)
  return request.post('/api/employees/import', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
}

export function exportEmployees(params?: any) {
  return request.get('/api/employees/export', { params, responseType: 'blob' })
}

export function uploadAttachment(empId: number, file: File) {
  const formData = new FormData()
  formData.append('file', file)
  return request.post(`/api/employees/${empId}/attachments`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
}

export function getAttachments(empId: number) {
  return request.get(`/api/employees/${empId}/attachments`)
}

export function deleteAttachment(empId: number, attachmentId: number) {
  return request.delete(`/api/employees/${empId}/attachments/${attachmentId}`)
}
