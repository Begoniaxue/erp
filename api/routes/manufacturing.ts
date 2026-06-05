import { Router, type Request, type Response } from 'express'
import * as mrpService from '../service/mrpService.js'
import * as bomService from '../service/bomService.js'
import * as productionPlanService from '../service/productionPlanService.js'
import * as workOrderService from '../service/workOrderService.js'
import * as pickingService from '../service/pickingService.js'
import * as laborHourService from '../service/laborHourService.js'
import * as lossStatisticsService from '../service/lossStatisticsService.js'
import { success, fail } from '../utils/response.js'
import { authMiddleware } from '../middleware/auth.js'
import { rbacMiddleware } from '../middleware/rbac.js'

const router = Router()

router.use(authMiddleware)

router.get('/workcenters', rbacMiddleware('mrp:workcenter:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await mrpService.getWorkcenterList()
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/workcenters/:id', rbacMiddleware('mrp:workcenter:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const workcenter = await mrpService.getWorkcenterById(id)
    success(res, workcenter)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/workcenters', rbacMiddleware('mrp:workcenter:add'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = await mrpService.createWorkcenter(req.body)
    success(res, { id })
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/workcenters/:id', rbacMiddleware('mrp:workcenter:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await mrpService.updateWorkcenter(id, req.body)
    success(res, null, '更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.delete('/workcenters/:id', rbacMiddleware('mrp:workcenter:delete'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await mrpService.deleteWorkcenter(id)
    success(res, null, '删除成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/workcenters/:id/status', rbacMiddleware('mrp:workcenter:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const { status } = req.body
    await mrpService.updateWorkcenterStatus(id, status)
    success(res, null, '状态更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/processes', rbacMiddleware('mrp:process:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await mrpService.getProcessList()
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/processes/:id', rbacMiddleware('mrp:process:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const process = await mrpService.getProcessById(id)
    success(res, process)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/processes', rbacMiddleware('mrp:process:add'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = await mrpService.createProcess(req.body)
    success(res, { id })
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/processes/:id', rbacMiddleware('mrp:process:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await mrpService.updateProcess(id, req.body)
    success(res, null, '更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.delete('/processes/:id', rbacMiddleware('mrp:process:delete'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await mrpService.deleteProcess(id)
    success(res, null, '删除成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/processes/:id/status', rbacMiddleware('mrp:process:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const { status } = req.body
    await mrpService.updateProcessStatus(id, status)
    success(res, null, '状态更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/boms', rbacMiddleware('mrp:bom:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await bomService.getBomList()
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/boms/:id', rbacMiddleware('mrp:bom:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const bom = await bomService.getBomById(id)
    success(res, bom)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/boms/:id/tree', rbacMiddleware('mrp:bom:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const tree = await bomService.getBomItemTree(id)
    success(res, tree)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/boms', rbacMiddleware('mrp:bom:add'), async (req: Request, res: Response): Promise<void> => {
  try {
    const { data, items } = req.body
    const id = await bomService.createBom(data, items || [])
    success(res, { id })
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/boms/:id', rbacMiddleware('mrp:bom:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const { data, items } = req.body
    await bomService.updateBom(id, data, items || [])
    success(res, null, '更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/boms/:id/status', rbacMiddleware('mrp:bom:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const { status } = req.body
    await bomService.updateBomStatus(id, status)
    success(res, null, '状态更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.delete('/boms/:id', rbacMiddleware('mrp:bom:delete'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await bomService.deleteBom(id)
    success(res, null, '删除成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/plans', rbacMiddleware('mrp:plan:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await productionPlanService.getProductionPlanList()
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/plans/:id', rbacMiddleware('mrp:plan:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const plan = await productionPlanService.getProductionPlanById(id)
    success(res, plan)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/plans', rbacMiddleware('mrp:plan:add'), async (req: Request, res: Response): Promise<void> => {
  try {
    const { data, items } = req.body
    const id = await productionPlanService.createProductionPlan(data, items || [])
    success(res, { id })
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/plans/:id', rbacMiddleware('mrp:plan:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const { data, items } = req.body
    await productionPlanService.updateProductionPlan(id, data, items || [])
    success(res, null, '更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/plans/:id/status', rbacMiddleware('mrp:plan:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const { status } = req.body
    await productionPlanService.updateProductionPlanStatus(id, status)
    success(res, null, '状态更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.delete('/plans/:id', rbacMiddleware('mrp:plan:delete'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await productionPlanService.deleteProductionPlan(id)
    success(res, null, '删除成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/work-orders', rbacMiddleware('mrp:workorder:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await workOrderService.getWorkOrderList()
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/work-orders/:id', rbacMiddleware('mrp:workorder:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const workOrder = await workOrderService.getWorkOrderById(id)
    success(res, workOrder)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/work-orders', rbacMiddleware('mrp:workorder:add'), async (req: Request, res: Response): Promise<void> => {
  try {
    const { data, items, processes } = req.body
    const id = await workOrderService.createWorkOrder(data, items || [], processes || [])
    success(res, { id })
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/work-orders/:id', rbacMiddleware('mrp:workorder:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const { data, items, processes } = req.body
    await workOrderService.updateWorkOrder(id, data, items || [], processes || [])
    success(res, null, '更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/work-orders/:id/status', rbacMiddleware('mrp:workorder:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const { status } = req.body
    await workOrderService.updateWorkOrderStatus(id, status)
    success(res, null, '状态更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/work-orders/:id/start', rbacMiddleware('mrp:workorder:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await workOrderService.updateWorkOrderStatus(id, 2)
    success(res, null, '开工成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/work-orders/:id/complete', rbacMiddleware('mrp:workorder:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await workOrderService.updateWorkOrderStatus(id, 3)
    success(res, null, '完工成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/work-orders/:id/process-update', rbacMiddleware('mrp:workorder:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const workOrderId = Number(req.params.id)
    const { processId, ...data } = req.body
    await workOrderService.updateProcessProgress(workOrderId, processId, data)
    success(res, null, '工序进度更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/work-orders/:id/pick', rbacMiddleware('mrp:workorder:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const workOrderId = Number(req.params.id)
    const { itemId, actualQuantity } = req.body
    await workOrderService.pickingMaterial(workOrderId, itemId, actualQuantity)
    success(res, null, '领料成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/work-orders/:id/return', rbacMiddleware('mrp:workorder:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const workOrderId = Number(req.params.id)
    const { itemId, returnedQuantity } = req.body
    await workOrderService.returnMaterial(workOrderId, itemId, returnedQuantity)
    success(res, null, '退料成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/work-orders/:id/stock-in', rbacMiddleware('mrp:workorder:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const workOrderId = Number(req.params.id)
    const result = await workOrderService.completeWorkOrder(workOrderId, req.body)
    success(res, result, '完工入库成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.delete('/work-orders/:id', rbacMiddleware('mrp:workorder:delete'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await workOrderService.deleteWorkOrder(id)
    success(res, null, '删除成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/work-orders/progress', rbacMiddleware('mrp:workorder:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await workOrderService.getWorkOrderProgressList()
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/work-orders/statistics', rbacMiddleware('mrp:workorder:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const statistics = await workOrderService.getWorkOrderStatistics()
    success(res, statistics)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/operators', rbacMiddleware('mrp:workorder:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await mrpService.getOperatorList()
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/pickings', rbacMiddleware('mrp:picking:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await pickingService.getPickingList()
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/pickings/:id', rbacMiddleware('mrp:picking:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const picking = await pickingService.getPickingById(id)
    success(res, picking)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/pickings', rbacMiddleware('mrp:picking:add'), async (req: Request, res: Response): Promise<void> => {
  try {
    const { data, items } = req.body
    const id = await pickingService.createPicking(data, items || [])
    success(res, { id })
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/pickings/:id', rbacMiddleware('mrp:picking:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const { data, items } = req.body
    await pickingService.updatePicking(id, data, items || [])
    success(res, null, '更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/pickings/:id/status', rbacMiddleware('mrp:picking:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const { status } = req.body
    await pickingService.updatePickingStatus(id, status)
    success(res, null, '状态更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.delete('/pickings/:id', rbacMiddleware('mrp:picking:delete'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await pickingService.deletePicking(id)
    success(res, null, '删除成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/labor-hours', rbacMiddleware('mrp:laborhour:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await laborHourService.getLaborHourList()
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/labor-hours/statistics', rbacMiddleware('mrp:laborhour:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const workOrderId = req.query.workOrderId ? Number(req.query.workOrderId) : undefined
    const operatorId = req.query.operatorId ? Number(req.query.operatorId) : undefined
    const startDate = req.query.startDate ? String(req.query.startDate) : undefined
    const endDate = req.query.endDate ? String(req.query.endDate) : undefined
    const statistics = await laborHourService.getLaborHourStatistics(workOrderId, operatorId, startDate, endDate)
    success(res, statistics)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/labor-hours/:id', rbacMiddleware('mrp:laborhour:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const laborHour = await laborHourService.getLaborHourById(id)
    success(res, laborHour)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/labor-hours', rbacMiddleware('mrp:laborhour:add'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = await laborHourService.createLaborHour(req.body)
    success(res, { id })
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/labor-hours/:id', rbacMiddleware('mrp:laborhour:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await laborHourService.updateLaborHour(id, req.body)
    success(res, null, '更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/labor-hours/:id/status', rbacMiddleware('mrp:laborhour:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const { status } = req.body
    await laborHourService.updateLaborHourStatus(id, status)
    success(res, null, '状态更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.delete('/labor-hours/:id', rbacMiddleware('mrp:laborhour:delete'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await laborHourService.deleteLaborHour(id)
    success(res, null, '删除成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/loss-statistics', rbacMiddleware('mrp:loss:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await lossStatisticsService.getLossStatisticsList()
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/loss-statistics/summary', rbacMiddleware('mrp:loss:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const workOrderId = req.query.workOrderId ? Number(req.query.workOrderId) : undefined
    const materialId = req.query.materialId ? Number(req.query.materialId) : undefined
    const productId = req.query.productId ? Number(req.query.productId) : undefined
    const startDate = req.query.startDate ? String(req.query.startDate) : undefined
    const endDate = req.query.endDate ? String(req.query.endDate) : undefined
    const summary = await lossStatisticsService.getLossStatisticsSummary(workOrderId, materialId, productId, startDate, endDate)
    success(res, summary)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/loss-statistics/:id', rbacMiddleware('mrp:loss:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const lossStatistics = await lossStatisticsService.getLossStatisticsById(id)
    success(res, lossStatistics)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/loss-statistics', rbacMiddleware('mrp:loss:add'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = await lossStatisticsService.createLossStatistics(req.body)
    success(res, { id })
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/loss-statistics/:id', rbacMiddleware('mrp:loss:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await lossStatisticsService.updateLossStatistics(id, req.body)
    success(res, null, '更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.delete('/loss-statistics/:id', rbacMiddleware('mrp:loss:delete'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await lossStatisticsService.deleteLossStatistics(id)
    success(res, null, '删除成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/loss-statistics/material-group', rbacMiddleware('mrp:loss:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const startDate = req.query.startDate ? String(req.query.startDate) : undefined
    const endDate = req.query.endDate ? String(req.query.endDate) : undefined
    const list = await lossStatisticsService.getLossMaterialGroup(startDate, endDate)
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

export default router
