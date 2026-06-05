import request from '@/utils/request'

export function getAdjustmentList() {
  return request({
    url: '/api/inventory/adjustments',
    method: 'get'
  })
}

export function getAdjustmentById(id: number) {
  return request({
    url: `/api/inventory/adjustments/${id}`,
    method: 'get'
  })
}

export function createAdjustment(data: any, items: any[]) {
  return request({
    url: '/api/inventory/adjustments',
    method: 'post',
    data: { data, items }
  })
}

export function updateAdjustment(id: number, data: any, items: any[]) {
  return request({
    url: `/api/inventory/adjustments/${id}`,
    method: 'put',
    data: { data, items }
  })
}

export function updateAdjustmentStatus(id: number, status: number) {
  return request({
    url: `/api/inventory/adjustments/${id}/status`,
    method: 'put',
    data: { status }
  })
}

export function auditAdjustment(id: number) {
  return request({
    url: `/api/inventory/adjustments/${id}/audit`,
    method: 'put'
  })
}

export function deleteAdjustment(id: number) {
  return request({
    url: `/api/inventory/adjustments/${id}`,
    method: 'delete'
  })
}
