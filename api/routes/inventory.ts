import { Router, type Request, type Response } from 'express'
import * as inventoryService from '../service/inventoryService.js'
import * as stockInService from '../service/stockInService.js'
import * as stockOutService from '../service/stockOutService.js'
import * as transferService from '../service/transferService.js'
import * as stocktakeService from '../service/stocktakeService.js'
import * as adjustmentService from '../service/adjustmentService.js'
import * as scrapService from '../service/scrapService.js'
import * as ledgerService from '../service/ledgerService.js'
import { success, fail } from '../utils/response.js'
import { authMiddleware } from '../middleware/auth.js'
import { rbacMiddleware } from '../middleware/rbac.js'

const router = Router()

router.use(authMiddleware)

router.get('/warehouses', rbacMiddleware('inventory:warehouse:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await inventoryService.getWarehouseList()
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/warehouses/:id', rbacMiddleware('inventory:warehouse:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const warehouse = await inventoryService.getWarehouseById(id)
    success(res, warehouse)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/warehouses', rbacMiddleware('inventory:warehouse:add'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = await inventoryService.createWarehouse(req.body)
    success(res, { id })
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/warehouses/:id', rbacMiddleware('inventory:warehouse:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await inventoryService.updateWarehouse(id, req.body)
    success(res, null, '更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/warehouses/:id/status', rbacMiddleware('inventory:warehouse:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const { status } = req.body
    await inventoryService.updateWarehouseStatus(id, status)
    success(res, null, '状态更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.delete('/warehouses/:id', rbacMiddleware('inventory:warehouse:delete'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await inventoryService.deleteWarehouse(id)
    success(res, null, '删除成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/locations', rbacMiddleware('inventory:location:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await inventoryService.getLocationList()
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/locations/:id', rbacMiddleware('inventory:location:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const location = await inventoryService.getLocationById(id)
    success(res, location)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/locations', rbacMiddleware('inventory:location:add'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = await inventoryService.createLocation(req.body)
    success(res, { id })
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/locations/:id', rbacMiddleware('inventory:location:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await inventoryService.updateLocation(id, req.body)
    success(res, null, '更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/locations/:id/status', rbacMiddleware('inventory:location:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const { status } = req.body
    await inventoryService.updateLocationStatus(id, status)
    success(res, null, '状态更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.delete('/locations/:id', rbacMiddleware('inventory:location:delete'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await inventoryService.deleteLocation(id)
    success(res, null, '删除成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/categories', rbacMiddleware('inventory:category:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await inventoryService.getMaterialCategoryList()
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/categories/:id', rbacMiddleware('inventory:category:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const category = await inventoryService.getMaterialCategoryById(id)
    success(res, category)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/categories', rbacMiddleware('inventory:category:add'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = await inventoryService.createMaterialCategory(req.body)
    success(res, { id })
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/categories/:id', rbacMiddleware('inventory:category:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await inventoryService.updateMaterialCategory(id, req.body)
    success(res, null, '更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/categories/:id/status', rbacMiddleware('inventory:category:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const { status } = req.body
    await inventoryService.updateMaterialCategoryStatus(id, status)
    success(res, null, '状态更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.delete('/categories/:id', rbacMiddleware('inventory:category:delete'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await inventoryService.deleteMaterialCategory(id)
    success(res, null, '删除成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/materials', rbacMiddleware('inventory:material:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await inventoryService.getMaterialList()
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/materials/:id', rbacMiddleware('inventory:material:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const material = await inventoryService.getMaterialById(id)
    success(res, material)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/materials', rbacMiddleware('inventory:material:add'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = await inventoryService.createMaterial(req.body)
    success(res, { id })
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/materials/:id', rbacMiddleware('inventory:material:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await inventoryService.updateMaterial(id, req.body)
    success(res, null, '更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/materials/:id/status', rbacMiddleware('inventory:material:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const { status } = req.body
    await inventoryService.updateMaterialStatus(id, status)
    success(res, null, '状态更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.delete('/materials/:id', rbacMiddleware('inventory:material:delete'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await inventoryService.deleteMaterial(id)
    success(res, null, '删除成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/stock', rbacMiddleware('inventory:stock:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await inventoryService.getStockList()
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/stock/:id', rbacMiddleware('inventory:stock:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const stock = await inventoryService.getStockById(id)
    success(res, stock)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/stock/export', rbacMiddleware('inventory:stock:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await inventoryService.exportStock()
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/warnings', rbacMiddleware('inventory:warning:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await inventoryService.getStockWarningList()
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/warnings/:id', rbacMiddleware('inventory:warning:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const warning = await inventoryService.getStockWarningById(id)
    success(res, warning)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/warnings/:id/handle', rbacMiddleware('inventory:warning:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await inventoryService.handleStockWarning(id, req.body)
    success(res, null, '处理成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/stock-ins', rbacMiddleware('inventory:stockIn:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await stockInService.getStockInList()
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/stock-ins/:id', rbacMiddleware('inventory:stockIn:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const stockIn = await stockInService.getStockInById(id)
    success(res, stockIn)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/stock-ins', rbacMiddleware('inventory:stockIn:add'), async (req: Request, res: Response): Promise<void> => {
  try {
    const { data, items } = req.body
    const id = await stockInService.createStockIn(data, items || [])
    success(res, { id })
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/stock-ins/:id', rbacMiddleware('inventory:stockIn:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const { data, items } = req.body
    await stockInService.updateStockIn(id, data, items || [])
    success(res, null, '更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/stock-ins/:id/status', rbacMiddleware('inventory:stockIn:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const { status } = req.body
    await stockInService.updateStockInStatus(id, status)
    success(res, null, '状态更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/stock-ins/:id/audit', rbacMiddleware('inventory:stockIn:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const operatorId = req.user?.userId || 0
    await stockInService.auditStockIn(id, operatorId)
    success(res, null, '审核成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.delete('/stock-ins/:id', rbacMiddleware('inventory:stockIn:delete'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await stockInService.deleteStockIn(id)
    success(res, null, '删除成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/stock-outs', rbacMiddleware('inventory:stockOut:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await stockOutService.getStockOutList()
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/stock-outs/:id', rbacMiddleware('inventory:stockOut:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const stockOut = await stockOutService.getStockOutById(id)
    success(res, stockOut)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/stock-outs', rbacMiddleware('inventory:stockOut:add'), async (req: Request, res: Response): Promise<void> => {
  try {
    const { data, items } = req.body
    const id = await stockOutService.createStockOut(data, items || [])
    success(res, { id })
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/stock-outs/:id', rbacMiddleware('inventory:stockOut:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const { data, items } = req.body
    await stockOutService.updateStockOut(id, data, items || [])
    success(res, null, '更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/stock-outs/:id/status', rbacMiddleware('inventory:stockOut:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const { status } = req.body
    await stockOutService.updateStockOutStatus(id, status)
    success(res, null, '状态更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/stock-outs/:id/audit', rbacMiddleware('inventory:stockOut:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const operatorId = req.user?.userId || 0
    await stockOutService.auditStockOut(id, operatorId)
    success(res, null, '审核成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.delete('/stock-outs/:id', rbacMiddleware('inventory:stockOut:delete'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await stockOutService.deleteStockOut(id)
    success(res, null, '删除成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/transfers', rbacMiddleware('inventory:transfer:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await transferService.getTransferList()
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/transfers/:id', rbacMiddleware('inventory:transfer:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const transfer = await transferService.getTransferById(id)
    success(res, transfer)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/transfers', rbacMiddleware('inventory:transfer:add'), async (req: Request, res: Response): Promise<void> => {
  try {
    const { data, items } = req.body
    const id = await transferService.createTransfer(data, items || [])
    success(res, { id })
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/transfers/:id', rbacMiddleware('inventory:transfer:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const { data, items } = req.body
    await transferService.updateTransfer(id, data, items || [])
    success(res, null, '更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/transfers/:id/status', rbacMiddleware('inventory:transfer:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const { status } = req.body
    await transferService.updateTransferStatus(id, status)
    success(res, null, '状态更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/transfers/:id/audit', rbacMiddleware('inventory:transfer:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const operatorId = req.user?.userId || 0
    await transferService.auditTransfer(id, operatorId)
    success(res, null, '审核成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.delete('/transfers/:id', rbacMiddleware('inventory:transfer:delete'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await transferService.deleteTransfer(id)
    success(res, null, '删除成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/stocktakes', rbacMiddleware('inventory:stocktake:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await stocktakeService.getStocktakeList()
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/stocktakes/:id', rbacMiddleware('inventory:stocktake:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const stocktake = await stocktakeService.getStocktakeById(id)
    success(res, stocktake)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/stocktakes', rbacMiddleware('inventory:stocktake:add'), async (req: Request, res: Response): Promise<void> => {
  try {
    const { data, items } = req.body
    const id = await stocktakeService.createStocktake(data, items || [])
    success(res, { id })
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/stocktakes/:id', rbacMiddleware('inventory:stocktake:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const { data, items } = req.body
    await stocktakeService.updateStocktake(id, data, items || [])
    success(res, null, '更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/stocktakes/:id/status', rbacMiddleware('inventory:stocktake:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const { status } = req.body
    await stocktakeService.updateStocktakeStatus(id, status)
    success(res, null, '状态更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/stocktakes/:id/audit', rbacMiddleware('inventory:stocktake:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const operatorId = req.user?.userId || 0
    await stocktakeService.auditStocktake(id, operatorId)
    success(res, null, '审核成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.delete('/stocktakes/:id', rbacMiddleware('inventory:stocktake:delete'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await stocktakeService.deleteStocktake(id)
    success(res, null, '删除成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/adjustments', rbacMiddleware('inventory:adjustment:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await adjustmentService.getAdjustmentList()
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/adjustments/:id', rbacMiddleware('inventory:adjustment:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const adjustment = await adjustmentService.getAdjustmentById(id)
    success(res, adjustment)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/adjustments', rbacMiddleware('inventory:adjustment:add'), async (req: Request, res: Response): Promise<void> => {
  try {
    const { data, items } = req.body
    const id = await adjustmentService.createAdjustment(data, items || [])
    success(res, { id })
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/adjustments/:id', rbacMiddleware('inventory:adjustment:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const { data, items } = req.body
    await adjustmentService.updateAdjustment(id, data, items || [])
    success(res, null, '更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/adjustments/:id/status', rbacMiddleware('inventory:adjustment:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const { status } = req.body
    await adjustmentService.updateAdjustmentStatus(id, status)
    success(res, null, '状态更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/adjustments/:id/audit', rbacMiddleware('inventory:adjustment:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const operatorId = req.user?.userId || 0
    await adjustmentService.auditAdjustment(id, operatorId)
    success(res, null, '审核成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.delete('/adjustments/:id', rbacMiddleware('inventory:adjustment:delete'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await adjustmentService.deleteAdjustment(id)
    success(res, null, '删除成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/scraps', rbacMiddleware('inventory:scrap:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await scrapService.getScrapList()
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/scraps/:id', rbacMiddleware('inventory:scrap:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const scrap = await scrapService.getScrapById(id)
    success(res, scrap)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/scraps', rbacMiddleware('inventory:scrap:add'), async (req: Request, res: Response): Promise<void> => {
  try {
    const { data, items } = req.body
    const id = await scrapService.createScrap(data, items || [])
    success(res, { id })
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/scraps/:id', rbacMiddleware('inventory:scrap:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const { data, items } = req.body
    await scrapService.updateScrap(id, data, items || [])
    success(res, null, '更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/scraps/:id/status', rbacMiddleware('inventory:scrap:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const { status } = req.body
    await scrapService.updateScrapStatus(id, status)
    success(res, null, '状态更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/scraps/:id/audit', rbacMiddleware('inventory:scrap:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const operatorId = req.user?.userId || 0
    await scrapService.auditScrap(id, operatorId)
    success(res, null, '审核成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.delete('/scraps/:id', rbacMiddleware('inventory:scrap:delete'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await scrapService.deleteScrap(id)
    success(res, null, '删除成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/ledgers', rbacMiddleware('inventory:ledger:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await ledgerService.getLedgerList()
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/ledgers/summary', rbacMiddleware('inventory:ledger:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const summary = await ledgerService.getLedgerSummary()
    success(res, summary)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/ledgers/export', rbacMiddleware('inventory:ledger:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await ledgerService.exportLedger()
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/ledgers/material/:materialId', rbacMiddleware('inventory:ledger:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const materialId = Number(req.params.materialId)
    const list = await ledgerService.getLedgersByMaterial(materialId)
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/ledgers/warehouse/:warehouseId', rbacMiddleware('inventory:ledger:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const warehouseId = Number(req.params.warehouseId)
    const list = await ledgerService.getLedgersByWarehouse(warehouseId)
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/ledgers/:id', rbacMiddleware('inventory:ledger:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const ledger = await ledgerService.getLedgerById(id)
    success(res, ledger)
  } catch (error: any) {
    fail(res, error.message)
  }
})

export default router
