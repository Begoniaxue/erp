import request from '@/utils/request'

export function getStocktakeList() {
  return request({
    url: '/api/inventory/stocktakes',
    method: 'get'
  })
}

export function getStocktakeById(id: number) {
  return request({
    url: `/api/inventory/stocktakes/${id}`,
    method: 'get'
  })
}

export function createStocktake(data: any, items: any[]) {
  return request({
    url: '/api/inventory/stocktakes',
    method: 'post',
    data: { data, items }
  })
}

export function updateStocktake(id: number, data: any, items: any[]) {
  return request({
    url: `/api/inventory/stocktakes/${id}`,
    method: 'put',
    data: { data, items }
  })
}

export function updateStocktakeStatus(id: number, status: number) {
  return request({
    url: `/api/inventory/stocktakes/${id}/status`,
    method: 'put',
    data: { status }
  })
}

export function auditStocktake(id: number) {
  return request({
    url: `/api/inventory/stocktakes/${id}/audit`,
    method: 'put'
  })
}

export function deleteStocktake(id: number) {
  return request({
    url: `/api/inventory/stocktakes/${id}`,
    method: 'delete'
  })
}
