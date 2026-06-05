import request from '@/utils/request'

export function getStockInList() {
  return request({
    url: '/api/inventory/stock-ins',
    method: 'get'
  })
}

export function getStockInById(id: number) {
  return request({
    url: `/api/inventory/stock-ins/${id}`,
    method: 'get'
  })
}

export function createStockIn(data: any, items: any[]) {
  return request({
    url: '/api/inventory/stock-ins',
    method: 'post',
    data: { data, items }
  })
}

export function updateStockIn(id: number, data: any, items: any[]) {
  return request({
    url: `/api/inventory/stock-ins/${id}`,
    method: 'put',
    data: { data, items }
  })
}

export function updateStockInStatus(id: number, status: number) {
  return request({
    url: `/api/inventory/stock-ins/${id}/status`,
    method: 'put',
    data: { status }
  })
}

export function auditStockIn(id: number) {
  return request({
    url: `/api/inventory/stock-ins/${id}/audit`,
    method: 'put'
  })
}

export function deleteStockIn(id: number) {
  return request({
    url: `/api/inventory/stock-ins/${id}`,
    method: 'delete'
  })
}
