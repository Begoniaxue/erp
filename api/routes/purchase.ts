import { Router, type Request, type Response } from 'express'
import * as purchaseService from '../service/purchaseService.js'
import { success, fail } from '../utils/response.js'
import { authMiddleware } from '../middleware/auth.js'
import { rbacMiddleware } from '../middleware/rbac.js'

const router = Router()

router.use(authMiddleware)

router.get('/supplier-categories', rbacMiddleware('purchase:supplier:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await purchaseService.getSupplierCategoryList()
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/supplier-categories', rbacMiddleware('purchase:supplier:add'), async (req: Request, res: Response): Promise<void> => {
  try {
    const { category_name, sort } = req.body
    if (!category_name) {
      fail(res, '分类名称不能为空')
      return
    }
    const id = await purchaseService.createSupplierCategory(category_name, sort || 0)
    success(res, { id })
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/supplier-categories/:id', rbacMiddleware('purchase:supplier:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const { category_name, sort, status } = req.body
    await purchaseService.updateSupplierCategory(id, category_name, sort, status)
    success(res, null, '更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.delete('/supplier-categories/:id', rbacMiddleware('purchase:supplier:delete'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await purchaseService.deleteSupplierCategory(id)
    success(res, null, '删除成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/suppliers', rbacMiddleware('purchase:supplier:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await purchaseService.getSupplierList()
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/suppliers/:id', rbacMiddleware('purchase:supplier:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const supplier = await purchaseService.getSupplierById(id)
    success(res, supplier)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/suppliers', rbacMiddleware('purchase:supplier:add'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = await purchaseService.createSupplier(req.body)
    success(res, { id })
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/suppliers/:id', rbacMiddleware('purchase:supplier:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await purchaseService.updateSupplier(id, req.body)
    success(res, null, '更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.delete('/suppliers/:id', rbacMiddleware('purchase:supplier:delete'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await purchaseService.deleteSupplier(id)
    success(res, null, '删除成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/products', rbacMiddleware('purchase:product:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await purchaseService.getProductList()
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/products', rbacMiddleware('purchase:product:add'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = await purchaseService.createProduct(req.body)
    success(res, { id })
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/products/:id', rbacMiddleware('purchase:product:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await purchaseService.updateProduct(id, req.body)
    success(res, null, '更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.delete('/products/:id', rbacMiddleware('purchase:product:delete'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await purchaseService.deleteProduct(id)
    success(res, null, '删除成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/purchase-requests', rbacMiddleware('purchase:request:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await purchaseService.getPurchaseRequestList()
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/purchase-requests/:id', rbacMiddleware('purchase:request:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const request = await purchaseService.getPurchaseRequestById(id)
    success(res, request)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/purchase-requests', rbacMiddleware('purchase:request:add'), async (req: Request, res: Response): Promise<void> => {
  try {
    const { data, items } = req.body
    const id = await purchaseService.createPurchaseRequest(data, items || [])
    success(res, { id })
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/purchase-requests/:id/status', rbacMiddleware('purchase:request:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const { status } = req.body
    await purchaseService.updatePurchaseRequestStatus(id, status)
    success(res, null, '状态更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.delete('/purchase-requests/:id', rbacMiddleware('purchase:request:delete'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await purchaseService.deletePurchaseRequest(id)
    success(res, null, '删除成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/purchase-orders', rbacMiddleware('purchase:order:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await purchaseService.getPurchaseOrderList()
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/purchase-orders/:id', rbacMiddleware('purchase:order:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const order = await purchaseService.getPurchaseOrderById(id)
    success(res, order)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/purchase-orders', rbacMiddleware('purchase:order:add'), async (req: Request, res: Response): Promise<void> => {
  try {
    const { data, items } = req.body
    const id = await purchaseService.createPurchaseOrder(data, items || [])
    success(res, { id })
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/purchase-orders/:id/status', rbacMiddleware('purchase:order:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const { status } = req.body
    await purchaseService.updatePurchaseOrderStatus(id, status)
    success(res, null, '状态更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.delete('/purchase-orders/:id', rbacMiddleware('purchase:order:delete'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await purchaseService.deletePurchaseOrder(id)
    success(res, null, '删除成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/receipts', rbacMiddleware('purchase:receipt:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await purchaseService.getReceiptList()
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/receipts/:id', rbacMiddleware('purchase:receipt:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const receipt = await purchaseService.getReceiptById(id)
    success(res, receipt)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/receipts', rbacMiddleware('purchase:receipt:add'), async (req: Request, res: Response): Promise<void> => {
  try {
    const { data, items } = req.body
    const id = await purchaseService.createReceipt(data, items || [])
    success(res, { id })
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/receipts/:id/status', rbacMiddleware('purchase:receipt:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const { status } = req.body
    await purchaseService.updateReceiptStatus(id, status)
    success(res, null, '状态更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.delete('/receipts/:id', rbacMiddleware('purchase:receipt:delete'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await purchaseService.deleteReceipt(id)
    success(res, null, '删除成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/returns', rbacMiddleware('purchase:return:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await purchaseService.getReturnList()
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/returns/:id', rbacMiddleware('purchase:return:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const returnData = await purchaseService.getReturnById(id)
    success(res, returnData)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/returns', rbacMiddleware('purchase:return:add'), async (req: Request, res: Response): Promise<void> => {
  try {
    const { data, items } = req.body
    const id = await purchaseService.createReturn(data, items || [])
    success(res, { id })
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/returns/:id/status', rbacMiddleware('purchase:return:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const { status } = req.body
    await purchaseService.updateReturnStatus(id, status)
    success(res, null, '状态更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.delete('/returns/:id', rbacMiddleware('purchase:return:delete'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await purchaseService.deleteReturn(id)
    success(res, null, '删除成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/price-history', rbacMiddleware('purchase:price:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const supplierId = req.query.supplierId ? Number(req.query.supplierId) : undefined
    const productId = req.query.productId ? Number(req.query.productId) : undefined
    const list = await purchaseService.getPriceHistory(supplierId, productId)
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/price-history', rbacMiddleware('purchase:price:add'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = await purchaseService.createPriceHistory(req.body)
    success(res, { id })
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/settlements', rbacMiddleware('purchase:settlement:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await purchaseService.getSettlementList()
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/settlements', rbacMiddleware('purchase:settlement:add'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = await purchaseService.createSettlement(req.body)
    success(res, { id })
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/settlements/:id/status', rbacMiddleware('purchase:settlement:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const { status } = req.body
    await purchaseService.updateSettlementStatus(id, status)
    success(res, null, '状态更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/payments', rbacMiddleware('purchase:payment:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await purchaseService.getPaymentList()
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/payments', rbacMiddleware('purchase:payment:add'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = await purchaseService.createPayment(req.body)
    success(res, { id })
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.delete('/payments/:id', rbacMiddleware('purchase:payment:delete'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await purchaseService.deletePayment(id)
    success(res, null, '删除成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

export default router
