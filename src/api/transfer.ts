import request from '@/utils/request'

export function getTransferList() {
  return request({
    url: '/api/inventory/transfers',
    method: 'get'
  })
}

export function getTransferById(id: number) {
  return request({
    url: `/api/inventory/transfers/${id}`,
    method: 'get'
  })
}

export function createTransfer(data: any, items: any[]) {
  return request({
    url: '/api/inventory/transfers',
    method: 'post',
    data: { data, items }
  })
}

export function updateTransfer(id: number, data: any, items: any[]) {
  return request({
    url: `/api/inventory/transfers/${id}`,
    method: 'put',
    data: { data, items }
  })
}

export function updateTransferStatus(id: number, status: number) {
  return request({
    url: `/api/inventory/transfers/${id}/status`,
    method: 'put',
    data: { status }
  })
}

export function auditTransfer(id: number) {
  return request({
    url: `/api/inventory/transfers/${id}/audit`,
    method: 'put'
  })
}

export function deleteTransfer(id: number) {
  return request({
    url: `/api/inventory/transfers/${id}`,
    method: 'delete'
  })
}
