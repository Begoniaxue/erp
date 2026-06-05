import request from '@/utils/request'

export function getWarehouseList() {
  return request({
    url: '/api/inventory/warehouses',
    method: 'get'
  })
}

export function getWarehouseById(id: number) {
  return request({
    url: `/api/inventory/warehouses/${id}`,
    method: 'get'
  })
}

export function createWarehouse(data: any) {
  return request({
    url: '/api/inventory/warehouses',
    method: 'post',
    data
  })
}

export function updateWarehouse(id: number, data: any) {
  return request({
    url: `/api/inventory/warehouses/${id}`,
    method: 'put',
    data
  })
}

export function updateWarehouseStatus(id: number, status: number) {
  return request({
    url: `/api/inventory/warehouses/${id}/status`,
    method: 'put',
    data: { status }
  })
}

export function deleteWarehouse(id: number) {
  return request({
    url: `/api/inventory/warehouses/${id}`,
    method: 'delete'
  })
}

export function getWarehouseLocationList() {
  return request({
    url: '/api/inventory/warehouse-locations',
    method: 'get'
  })
}

export function getWarehouseLocationById(id: number) {
  return request({
    url: `/api/inventory/warehouse-locations/${id}`,
    method: 'get'
  })
}

export function createWarehouseLocation(data: any) {
  return request({
    url: '/api/inventory/warehouse-locations',
    method: 'post',
    data
  })
}

export function updateWarehouseLocation(id: number, data: any) {
  return request({
    url: `/api/inventory/warehouse-locations/${id}`,
    method: 'put',
    data
  })
}

export function updateWarehouseLocationStatus(id: number, status: number) {
  return request({
    url: `/api/inventory/warehouse-locations/${id}/status`,
    method: 'put',
    data: { status }
  })
}

export function deleteWarehouseLocation(id: number) {
  return request({
    url: `/api/inventory/warehouse-locations/${id}`,
    method: 'delete'
  })
}

export function getMaterialCategoryList() {
  return request({
    url: '/api/inventory/material-categories',
    method: 'get'
  })
}

export function getMaterialCategoryById(id: number) {
  return request({
    url: `/api/inventory/material-categories/${id}`,
    method: 'get'
  })
}

export function createMaterialCategory(data: any) {
  return request({
    url: '/api/inventory/material-categories',
    method: 'post',
    data
  })
}

export function updateMaterialCategory(id: number, data: any) {
  return request({
    url: `/api/inventory/material-categories/${id}`,
    method: 'put',
    data
  })
}

export function updateMaterialCategoryStatus(id: number, status: number) {
  return request({
    url: `/api/inventory/material-categories/${id}/status`,
    method: 'put',
    data: { status }
  })
}

export function deleteMaterialCategory(id: number) {
  return request({
    url: `/api/inventory/material-categories/${id}`,
    method: 'delete'
  })
}

export function getMaterialList() {
  return request({
    url: '/api/inventory/materials',
    method: 'get'
  })
}

export function getMaterialById(id: number) {
  return request({
    url: `/api/inventory/materials/${id}`,
    method: 'get'
  })
}

export function createMaterial(data: any) {
  return request({
    url: '/api/inventory/materials',
    method: 'post',
    data
  })
}

export function updateMaterial(id: number, data: any) {
  return request({
    url: `/api/inventory/materials/${id}`,
    method: 'put',
    data
  })
}

export function updateMaterialStatus(id: number, status: number) {
  return request({
    url: `/api/inventory/materials/${id}/status`,
    method: 'put',
    data: { status }
  })
}

export function deleteMaterial(id: number) {
  return request({
    url: `/api/inventory/materials/${id}`,
    method: 'delete'
  })
}

export function getStockList(params?: any) {
  return request({
    url: '/api/inventory/stocks',
    method: 'get',
    params
  })
}

export function getStockWarningList(params?: any) {
  return request({
    url: '/api/inventory/stock-warnings',
    method: 'get',
    params
  })
}

export function getStockWarningById(id: number) {
  return request({
    url: `/api/inventory/stock-warnings/${id}`,
    method: 'get'
  })
}

export function handleStockWarning(id: number, data: any) {
  return request({
    url: `/api/inventory/stock-warnings/${id}/handle`,
    method: 'put',
    data
  })
}

export function exportLedger(params?: any) {
  return request({
    url: '/api/inventory/ledgers/export',
    method: 'get',
    params,
    responseType: 'blob'
  })
}

export function exportStock(params?: any) {
  return request({
    url: '/api/inventory/stocks/export',
    method: 'get',
    params,
    responseType: 'blob'
  })
}
