import request from '@/utils/request'

export function getScrapList() {
  return request({
    url: '/api/inventory/scraps',
    method: 'get'
  })
}

export function getScrapById(id: number) {
  return request({
    url: `/api/inventory/scraps/${id}`,
    method: 'get'
  })
}

export function createScrap(data: any, items: any[]) {
  return request({
    url: '/api/inventory/scraps',
    method: 'post',
    data: { data, items }
  })
}

export function updateScrap(id: number, data: any, items: any[]) {
  return request({
    url: `/api/inventory/scraps/${id}`,
    method: 'put',
    data: { data, items }
  })
}

export function updateScrapStatus(id: number, status: number) {
  return request({
    url: `/api/inventory/scraps/${id}/status`,
    method: 'put',
    data: { status }
  })
}

export function auditScrap(id: number) {
  return request({
    url: `/api/inventory/scraps/${id}/audit`,
    method: 'put'
  })
}

export function deleteScrap(id: number) {
  return request({
    url: `/api/inventory/scraps/${id}`,
    method: 'delete'
  })
}
