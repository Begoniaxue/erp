import request from '@/utils/request'

export function getWorkcenterList() {
  return request({
    url: '/api/manufacturing/workcenters',
    method: 'get'
  })
}

export function getWorkcenterById(id: number) {
  return request({
    url: `/api/manufacturing/workcenters/${id}`,
    method: 'get'
  })
}

export function createWorkcenter(data: any) {
  return request({
    url: '/api/manufacturing/workcenters',
    method: 'post',
    data
  })
}

export function updateWorkcenter(id: number, data: any) {
  return request({
    url: `/api/manufacturing/workcenters/${id}`,
    method: 'put',
    data
  })
}

export function updateWorkcenterStatus(id: number, status: number) {
  return request({
    url: `/api/manufacturing/workcenters/${id}/status`,
    method: 'put',
    data: { status }
  })
}

export function deleteWorkcenter(id: number) {
  return request({
    url: `/api/manufacturing/workcenters/${id}`,
    method: 'delete'
  })
}

export function getProcessList() {
  return request({
    url: '/api/manufacturing/processes',
    method: 'get'
  })
}

export function getProcessById(id: number) {
  return request({
    url: `/api/manufacturing/processes/${id}`,
    method: 'get'
  })
}

export function createProcess(data: any) {
  return request({
    url: '/api/manufacturing/processes',
    method: 'post',
    data
  })
}

export function updateProcess(id: number, data: any) {
  return request({
    url: `/api/manufacturing/processes/${id}`,
    method: 'put',
    data
  })
}

export function updateProcessStatus(id: number, status: number) {
  return request({
    url: `/api/manufacturing/processes/${id}/status`,
    method: 'put',
    data: { status }
  })
}

export function deleteProcess(id: number) {
  return request({
    url: `/api/manufacturing/processes/${id}`,
    method: 'delete'
  })
}

export function getBomList() {
  return request({
    url: '/api/manufacturing/boms',
    method: 'get'
  })
}

export function getBomById(id: number) {
  return request({
    url: `/api/manufacturing/boms/${id}`,
    method: 'get'
  })
}

export function getBomTree(id: number) {
  return request({
    url: `/api/manufacturing/boms/${id}/tree`,
    method: 'get'
  })
}

export function createBom(data: any, items: any[]) {
  return request({
    url: '/api/manufacturing/boms',
    method: 'post',
    data: { data, items }
  })
}

export function updateBom(id: number, data: any, items: any[]) {
  return request({
    url: `/api/manufacturing/boms/${id}`,
    method: 'put',
    data: { data, items }
  })
}

export function updateBomStatus(id: number, status: number) {
  return request({
    url: `/api/manufacturing/boms/${id}/status`,
    method: 'put',
    data: { status }
  })
}

export function deleteBom(id: number) {
  return request({
    url: `/api/manufacturing/boms/${id}`,
    method: 'delete'
  })
}

export function getProductionPlanList() {
  return request({
    url: '/api/manufacturing/production-plans',
    method: 'get'
  })
}

export function getProductionPlanById(id: number) {
  return request({
    url: `/api/manufacturing/production-plans/${id}`,
    method: 'get'
  })
}

export function createProductionPlan(data: any, items: any[]) {
  return request({
    url: '/api/manufacturing/production-plans',
    method: 'post',
    data: { data, items }
  })
}

export function updateProductionPlan(id: number, data: any, items: any[]) {
  return request({
    url: `/api/manufacturing/production-plans/${id}`,
    method: 'put',
    data: { data, items }
  })
}

export function updateProductionPlanStatus(id: number, status: number) {
  return request({
    url: `/api/manufacturing/production-plans/${id}/status`,
    method: 'put',
    data: { status }
  })
}

export function deleteProductionPlan(id: number) {
  return request({
    url: `/api/manufacturing/production-plans/${id}`,
    method: 'delete'
  })
}

export function getWorkOrderList() {
  return request({
    url: '/api/manufacturing/work-orders',
    method: 'get'
  })
}

export function getWorkOrderById(id: number) {
  return request({
    url: `/api/manufacturing/work-orders/${id}`,
    method: 'get'
  })
}

export function createWorkOrder(data: any, items: any[], processes: any[]) {
  return request({
    url: '/api/manufacturing/work-orders',
    method: 'post',
    data: { data, items, processes }
  })
}

export function updateWorkOrder(id: number, data: any, items: any[], processes: any[]) {
  return request({
    url: `/api/manufacturing/work-orders/${id}`,
    method: 'put',
    data: { data, items, processes }
  })
}

export function updateWorkOrderStatus(id: number, status: number) {
  return request({
    url: `/api/manufacturing/work-orders/${id}/status`,
    method: 'put',
    data: { status }
  })
}

export function startWorkOrder(id: number) {
  return request({
    url: `/api/manufacturing/work-orders/${id}/start`,
    method: 'post'
  })
}

export function completeWorkOrder(id: number) {
  return request({
    url: `/api/manufacturing/work-orders/${id}/complete`,
    method: 'post'
  })
}

export function updateWorkOrderProcess(id: number, data: any) {
  return request({
    url: `/api/manufacturing/work-orders/${id}/process`,
    method: 'put',
    data
  })
}

export function pickMaterial(id: number, items: any[]) {
  return request({
    url: `/api/manufacturing/work-orders/${id}/pick`,
    method: 'post',
    data: { items }
  })
}

export function returnMaterial(id: number, items: any[]) {
  return request({
    url: `/api/manufacturing/work-orders/${id}/return`,
    method: 'post',
    data: { items }
  })
}

export function stockInWorkOrder(id: number, data: any) {
  return request({
    url: `/api/manufacturing/work-orders/${id}/stock-in`,
    method: 'post',
    data
  })
}

export function deleteWorkOrder(id: number) {
  return request({
    url: `/api/manufacturing/work-orders/${id}`,
    method: 'delete'
  })
}

export function getPickingList() {
  return request({
    url: '/api/manufacturing/pickings',
    method: 'get'
  })
}

export function getPickingById(id: number) {
  return request({
    url: `/api/manufacturing/pickings/${id}`,
    method: 'get'
  })
}

export function createPicking(data: any, items: any[]) {
  return request({
    url: '/api/manufacturing/pickings',
    method: 'post',
    data: { data, items }
  })
}

export function updatePicking(id: number, data: any, items: any[]) {
  return request({
    url: `/api/manufacturing/pickings/${id}`,
    method: 'put',
    data: { data, items }
  })
}

export function updatePickingStatus(id: number, status: number) {
  return request({
    url: `/api/manufacturing/pickings/${id}/status`,
    method: 'put',
    data: { status }
  })
}

export function deletePicking(id: number) {
  return request({
    url: `/api/manufacturing/pickings/${id}`,
    method: 'delete'
  })
}

export function getLaborHourList(params?: any) {
  return request({
    url: '/api/manufacturing/labor-hours',
    method: 'get',
    params
  })
}

export function getLaborHourById(id: number) {
  return request({
    url: `/api/manufacturing/labor-hours/${id}`,
    method: 'get'
  })
}

export function getLaborHourStatistics(params: any) {
  return request({
    url: '/api/manufacturing/labor-hours/statistics',
    method: 'get',
    params
  })
}

export function createLaborHour(data: any) {
  return request({
    url: '/api/manufacturing/labor-hours',
    method: 'post',
    data
  })
}

export function updateLaborHour(id: number, data: any) {
  return request({
    url: `/api/manufacturing/labor-hours/${id}`,
    method: 'put',
    data
  })
}

export function deleteLaborHour(id: number) {
  return request({
    url: `/api/manufacturing/labor-hours/${id}`,
    method: 'delete'
  })
}

export function getLossStatisticsList(params?: any) {
  return request({
    url: '/api/manufacturing/loss-statistics',
    method: 'get',
    params
  })
}

export function getLossStatisticsById(id: number) {
  return request({
    url: `/api/manufacturing/loss-statistics/${id}`,
    method: 'get'
  })
}

export function getLossStatisticsSummary(params: any) {
  return request({
    url: '/api/manufacturing/loss-statistics/summary',
    method: 'get',
    params
  })
}

export function createLossStatistics(data: any) {
  return request({
    url: '/api/manufacturing/loss-statistics',
    method: 'post',
    data
  })
}

export function updateLossStatistics(id: number, data: any) {
  return request({
    url: `/api/manufacturing/loss-statistics/${id}`,
    method: 'put',
    data
  })
}

export function deleteLossStatistics(id: number) {
  return request({
    url: `/api/manufacturing/loss-statistics/${id}`,
    method: 'delete'
  })
}

export function getWorkOrderProgress(params?: any) {
  return request({
    url: '/api/manufacturing/work-orders/progress',
    method: 'get',
    params
  })
}

export function getWorkOrderStatistics() {
  return request({
    url: '/api/manufacturing/work-orders/statistics',
    method: 'get'
  })
}

export function getOperatorList() {
  return request({
    url: '/api/manufacturing/operators',
    method: 'get'
  })
}

export function getLossMaterialGroup(params?: any) {
  return request({
    url: '/api/manufacturing/loss-statistics/material-group',
    method: 'get',
    params
  })
}
