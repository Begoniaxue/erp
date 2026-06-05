import request from '@/utils/request'

export function getStockOutList() {
  return request({
    url: '/api/inventory/stock-outs',
    method: 'get'
  })
}

export function getStockOutById(id: number) {
  return request({
    url: `/api/inventory/stock-outs/${id}`,
    method: 'get'
  })
}

export function createStockOut(data: any, items: any[]) {
  return request({
    url: '/api/inventory/stock-outs',
    method: 'post',
    data: { data, items }
  })
}

export function updateStockOut(id: number, data: any, items: any[]) {
  return request({
    url: `/api/inventory/stock-outs/${id}`,
    method: 'put',
    data: { data, items }
  })
}

export function updateStockOutStatus(id: number, status: number) {
  return request({
    url: `/api/inventory/stock-outs/${id}/status`,
    method: 'put',
    data: { status }
  })
}

export function auditStockOut(id: number) {
  return request({
    url: `/api/inventory/stock-outs/${id}/audit`,
    method: 'put'
  })
}

export function deleteStockOut(id: number) {
  return request({
    url: `/api/inventory/stock-outs/${id}`,
    method: 'delete'
  })
}
