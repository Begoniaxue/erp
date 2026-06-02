import request from '@/utils/request'

export function getOperationLogs(params: any) {
  return request.get('/api/logs/operation', { params })
}

export function getLoginLogs(params: any) {
  return request.get('/api/logs/login', { params })
}

export function getDashboardStats() {
  return request.get('/api/logs/dashboard')
}
