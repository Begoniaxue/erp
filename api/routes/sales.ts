import { Router, type Request, type Response } from 'express'
import * as salesService from '../service/salesService.js'
import { success, fail } from '../utils/response.js'
import { authMiddleware } from '../middleware/auth.js'
import { rbacMiddleware } from '../middleware/rbac.js'

const router = Router()

router.use(authMiddleware)

router.get('/customer-categories', rbacMiddleware('sales:customer:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await salesService.getCustomerCategoryList()
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/customer-categories', rbacMiddleware('sales:customer:add'), async (req: Request, res: Response): Promise<void> => {
  try {
    const { category_name, sort } = req.body
    if (!category_name) {
      fail(res, '分类名称不能为空')
      return
    }
    const id = await salesService.createCustomerCategory(category_name, sort || 0)
    success(res, { id })
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/customer-categories/:id', rbacMiddleware('sales:customer:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const { category_name, sort, status } = req.body
    await salesService.updateCustomerCategory(id, category_name, sort, status)
    success(res, null, '更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.delete('/customer-categories/:id', rbacMiddleware('sales:customer:delete'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await salesService.deleteCustomerCategory(id)
    success(res, null, '删除成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/regions', rbacMiddleware('sales:region:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await salesService.getRegionList()
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/regions', rbacMiddleware('sales:region:add'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = await salesService.createRegion(req.body)
    success(res, { id })
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/regions/:id', rbacMiddleware('sales:region:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await salesService.updateRegion(id, req.body)
    success(res, null, '更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.delete('/regions/:id', rbacMiddleware('sales:region:delete'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await salesService.deleteRegion(id)
    success(res, null, '删除成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/customers', rbacMiddleware('sales:customer:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await salesService.getCustomerList()
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/customers/:id', rbacMiddleware('sales:customer:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const customer = await salesService.getCustomerById(id)
    success(res, customer)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/customers', rbacMiddleware('sales:customer:add'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = await salesService.createCustomer(req.body)
    success(res, { id })
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/customers/:id', rbacMiddleware('sales:customer:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await salesService.updateCustomer(id, req.body)
    success(res, null, '更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.delete('/customers/:id', rbacMiddleware('sales:customer:delete'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await salesService.deleteCustomer(id)
    success(res, null, '删除成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/customers/:id/follows', rbacMiddleware('sales:customer:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const customerId = Number(req.params.id)
    const list = await salesService.getCustomerFollows(customerId)
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/customers/:id/follows', rbacMiddleware('sales:customer:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const customerId = Number(req.params.id)
    const id = await salesService.createCustomerFollow({ ...req.body, customer_id: customerId })
    success(res, { id })
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/products', rbacMiddleware('sales:product:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await salesService.getSalesProductList()
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/products', rbacMiddleware('sales:product:add'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = await salesService.createSalesProduct(req.body)
    success(res, { id })
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/products/:id', rbacMiddleware('sales:product:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await salesService.updateSalesProduct(id, req.body)
    success(res, null, '更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.delete('/products/:id', rbacMiddleware('sales:product:delete'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await salesService.deleteSalesProduct(id)
    success(res, null, '删除成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/quotes', rbacMiddleware('sales:quote:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await salesService.getQuoteList()
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/quotes/:id', rbacMiddleware('sales:quote:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const quote = await salesService.getQuoteById(id)
    success(res, quote)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/quotes', rbacMiddleware('sales:quote:add'), async (req: Request, res: Response): Promise<void> => {
  try {
    const { data, items } = req.body
    const id = await salesService.createQuote(data, items || [])
    success(res, { id })
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/quotes/:id/status', rbacMiddleware('sales:quote:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const { status } = req.body
    await salesService.updateQuoteStatus(id, status)
    success(res, null, '状态更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.delete('/quotes/:id', rbacMiddleware('sales:quote:delete'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await salesService.deleteQuote(id)
    success(res, null, '删除成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/orders', rbacMiddleware('sales:order:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await salesService.getSalesOrderList()
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/orders/:id', rbacMiddleware('sales:order:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const order = await salesService.getSalesOrderById(id)
    success(res, order)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/orders', rbacMiddleware('sales:order:add'), async (req: Request, res: Response): Promise<void> => {
  try {
    const { data, items } = req.body
    const id = await salesService.createSalesOrder(data, items || [])
    success(res, { id })
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/orders/:id/status', rbacMiddleware('sales:order:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const { status } = req.body
    await salesService.updateSalesOrderStatus(id, status)
    success(res, null, '状态更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.delete('/orders/:id', rbacMiddleware('sales:order:delete'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await salesService.deleteSalesOrder(id)
    success(res, null, '删除成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/deliveries', rbacMiddleware('sales:delivery:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await salesService.getDeliveryList()
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/deliveries/:id', rbacMiddleware('sales:delivery:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const delivery = await salesService.getDeliveryById(id)
    success(res, delivery)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/deliveries', rbacMiddleware('sales:delivery:add'), async (req: Request, res: Response): Promise<void> => {
  try {
    const { data, items } = req.body
    const id = await salesService.createDelivery(data, items || [])
    success(res, { id })
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/deliveries/:id/status', rbacMiddleware('sales:delivery:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const { status } = req.body
    await salesService.updateDeliveryStatus(id, status)
    success(res, null, '状态更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.delete('/deliveries/:id', rbacMiddleware('sales:delivery:delete'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await salesService.deleteDelivery(id)
    success(res, null, '删除成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/returns', rbacMiddleware('sales:return:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await salesService.getSalesReturnList()
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/returns/:id', rbacMiddleware('sales:return:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const returnData = await salesService.getSalesReturnById(id)
    success(res, returnData)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/returns', rbacMiddleware('sales:return:add'), async (req: Request, res: Response): Promise<void> => {
  try {
    const { data, items } = req.body
    const id = await salesService.createSalesReturn(data, items || [])
    success(res, { id })
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/returns/:id/status', rbacMiddleware('sales:return:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const { status } = req.body
    await salesService.updateSalesReturnStatus(id, status)
    success(res, null, '状态更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.delete('/returns/:id', rbacMiddleware('sales:return:delete'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await salesService.deleteSalesReturn(id)
    success(res, null, '删除成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/receipts', rbacMiddleware('sales:receipt:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await salesService.getReceiptList()
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/receipts', rbacMiddleware('sales:receipt:add'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = await salesService.createReceipt(req.body)
    success(res, { id })
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.delete('/receipts/:id', rbacMiddleware('sales:receipt:delete'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await salesService.deleteReceipt(id)
    success(res, null, '删除成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/statistics', rbacMiddleware('sales:statistics:view'), async (req: Request, res: Response): Promise<void> => {
  try {
    const { startDate, endDate } = req.query
    const data = await salesService.getSalesStatistics(startDate as string, endDate as string)
    success(res, data)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/statistics/by-employee', rbacMiddleware('sales:statistics:view'), async (req: Request, res: Response): Promise<void> => {
  try {
    const { startDate, endDate } = req.query
    const data = await salesService.getSalesByEmployee(startDate as string, endDate as string)
    success(res, data)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/statistics/by-product', rbacMiddleware('sales:statistics:view'), async (req: Request, res: Response): Promise<void> => {
  try {
    const { startDate, endDate } = req.query
    const data = await salesService.getSalesByProduct(startDate as string, endDate as string)
    success(res, data)
  } catch (error: any) {
    fail(res, error.message)
  }
})

export default router
