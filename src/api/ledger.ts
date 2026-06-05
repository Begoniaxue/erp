import request from '@/utils/request'

export function getLedgerList(params?: any) {
  return request({
    url: '/api/inventory/ledgers',
    method: 'get',
    params
  })
}

export function getLedgerById(id: number) {
  return request({
    url: `/api/inventory/ledgers/${id}`,
    method: 'get'
  })
}

export function getLedgerByMaterial(materialId: number, params?: any) {
  return request({
    url: `/api/inventory/ledgers/material/${materialId}`,
    method: 'get',
    params
  })
}

export function getLedgerByWarehouse(warehouseId: number, params?: any) {
  return request({
    url: `/api/inventory/ledgers/warehouse/${warehouseId}`,
    method: 'get',
    params
  })
}

export function getLedgerSummary(params?: any) {
  return request({
    url: '/api/inventory/ledgers/summary',
    method: 'get',
    params
  })
}
