import { Router, type Request, type Response } from 'express'
import * as financeService from '../service/financeService.js'
import { success, fail } from '../utils/response.js'
import { authMiddleware } from '../middleware/auth.js'
import { rbacMiddleware } from '../middleware/rbac.js'

const router = Router()

router.use(authMiddleware)

router.get('/bank-accounts', rbacMiddleware('finance:bank:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await financeService.getBankAccountList()
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/bank-accounts/:id', rbacMiddleware('finance:bank:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const data = await financeService.getBankAccountById(id)
    success(res, data)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/bank-accounts', rbacMiddleware('finance:bank:add'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = await financeService.createBankAccount(req.body)
    success(res, { id })
  } catch (error: any) {
    success(res, null, error.message)
  }
})

router.put('/bank-accounts/:id', rbacMiddleware('finance:bank:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await financeService.updateBankAccount(id, req.body)
    success(res, null, '更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.delete('/bank-accounts/:id', rbacMiddleware('finance:bank:delete'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await financeService.deleteBankAccount(id)
    success(res, null, '删除成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/accounts', rbacMiddleware('finance:account:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await financeService.getFinanceAccountList()
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/accounts/:id', rbacMiddleware('finance:account:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const data = await financeService.getFinanceAccountById(id)
    success(res, data)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/accounts', rbacMiddleware('finance:account:add'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = await financeService.createFinanceAccount(req.body)
    success(res, { id })
  } catch (error: any) {
    success(res, null, error.message)
  }
})

router.put('/accounts/:id', rbacMiddleware('finance:account:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await financeService.updateFinanceAccount(id, req.body)
    success(res, null, '更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.delete('/accounts/:id', rbacMiddleware('finance:account:delete'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await financeService.deleteFinanceAccount(id)
    success(res, null, '删除成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/receivables', rbacMiddleware('finance:receivable:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await financeService.getReceivableList()
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/receivables/:id', rbacMiddleware('finance:receivable:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const data = await financeService.getReceivableById(id)
    success(res, data)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/receivables', rbacMiddleware('finance:receivable:add'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = await financeService.createReceivable(req.body)
    success(res, { id })
  } catch (error: any) {
    success(res, null, error.message)
  }
})

router.put('/receivables/:id', rbacMiddleware('finance:receivable:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await financeService.updateReceivable(id, req.body)
    success(res, null, '更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/receivables/:id/status', rbacMiddleware('finance:receivable:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const { status } = req.body
    await financeService.updateReceivableStatus(id, status)
    success(res, null, '状态更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.delete('/receivables/:id', rbacMiddleware('finance:receivable:delete'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await financeService.deleteReceivable(id)
    success(res, null, '删除成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/payables', rbacMiddleware('finance:payable:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await financeService.getPayableList()
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/payables/:id', rbacMiddleware('finance:payable:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const data = await financeService.getPayableById(id)
    success(res, data)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/payables', rbacMiddleware('finance:payable:add'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = await financeService.createPayable(req.body)
    success(res, { id })
  } catch (error: any) {
    success(res, null, error.message)
  }
})

router.put('/payables/:id', rbacMiddleware('finance:payable:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await financeService.updatePayable(id, req.body)
    success(res, null, '更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/payables/:id/status', rbacMiddleware('finance:payable:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const { status } = req.body
    await financeService.updatePayableStatus(id, status)
    success(res, null, '状态更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.delete('/payables/:id', rbacMiddleware('finance:payable:delete'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await financeService.deletePayable(id)
    success(res, null, '删除成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/payments', rbacMiddleware('finance:payment:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await financeService.getPaymentList()
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/payments/:id', rbacMiddleware('finance:payment:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const data = await financeService.getPaymentById(id)
    success(res, data)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/payments', rbacMiddleware('finance:payment:add'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = await financeService.createPayment(req.body)
    success(res, { id })
  } catch (error: any) {
    success(res, null, error.message)
  }
})

router.put('/payments/:id', rbacMiddleware('finance:payment:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await financeService.updatePayment(id, req.body)
    success(res, null, '更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/payments/:id/audit', rbacMiddleware('finance:payment:audit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const userId = req.user?.userId || 0
    await financeService.auditPayment(id, userId)
    success(res, null, '审核成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.delete('/payments/:id', rbacMiddleware('finance:payment:delete'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await financeService.deletePayment(id)
    success(res, null, '删除成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/expense-categories', rbacMiddleware('finance:expense-category:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await financeService.getExpenseCategoryList()
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/expense-categories/:id', rbacMiddleware('finance:expense-category:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const data = await financeService.getExpenseCategoryById(id)
    success(res, data)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/expense-categories', rbacMiddleware('finance:expense-category:add'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = await financeService.createExpenseCategory(req.body)
    success(res, { id })
  } catch (error: any) {
    success(res, null, error.message)
  }
})

router.put('/expense-categories/:id', rbacMiddleware('finance:expense-category:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await financeService.updateExpenseCategory(id, req.body)
    success(res, null, '更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.delete('/expense-categories/:id', rbacMiddleware('finance:expense-category:delete'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await financeService.deleteExpenseCategory(id)
    success(res, null, '删除成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/expenses', rbacMiddleware('finance:expense:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await financeService.getExpenseList()
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/expenses/:id', rbacMiddleware('finance:expense:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const data = await financeService.getExpenseById(id)
    success(res, data)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/expenses', rbacMiddleware('finance:expense:add'), async (req: Request, res: Response): Promise<void> => {
  try {
    const { data, items } = req.body
    const id = await financeService.createExpense(data, items || [])
    success(res, { id })
  } catch (error: any) {
    success(res, null, error.message)
  }
})

router.put('/expenses/:id/status', rbacMiddleware('finance:expense:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const { status } = req.body
    await financeService.updateExpenseStatus(id, status)
    success(res, null, '状态更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/expenses/:id/audit', rbacMiddleware('finance:expense:audit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const userId = req.user?.userId || 0
    await financeService.auditExpense(id, userId)
    success(res, null, '审核成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.delete('/expenses/:id', rbacMiddleware('finance:expense:delete'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await financeService.deleteExpense(id)
    success(res, null, '删除成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/daily-expenses', rbacMiddleware('finance:daily-expense:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await financeService.getDailyExpenseList()
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/daily-expenses/:id', rbacMiddleware('finance:daily-expense:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const data = await financeService.getDailyExpenseById(id)
    success(res, data)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/daily-expenses', rbacMiddleware('finance:daily-expense:add'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = await financeService.createDailyExpense(req.body)
    success(res, { id })
  } catch (error: any) {
    success(res, null, error.message)
  }
})

router.put('/daily-expenses/:id', rbacMiddleware('finance:daily-expense:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await financeService.updateDailyExpense(id, req.body)
    success(res, null, '更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/daily-expenses/:id/status', rbacMiddleware('finance:daily-expense:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const { status } = req.body
    await financeService.updateDailyExpenseStatus(id, status)
    success(res, null, '状态更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/daily-expenses/:id/audit', rbacMiddleware('finance:daily-expense:audit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const userId = req.user?.userId || 0
    await financeService.auditDailyExpense(id, userId)
    success(res, null, '审核成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.delete('/daily-expenses/:id', rbacMiddleware('finance:daily-expense:delete'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await financeService.deleteDailyExpense(id)
    success(res, null, '删除成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/vouchers', rbacMiddleware('finance:voucher:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await financeService.getVoucherList()
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/vouchers/:id', rbacMiddleware('finance:voucher:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const data = await financeService.getVoucherById(id)
    success(res, data)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/vouchers', rbacMiddleware('finance:voucher:add'), async (req: Request, res: Response): Promise<void> => {
  try {
    const { data, items } = req.body
    const id = await financeService.createVoucher(data, items || [])
    success(res, { id })
  } catch (error: any) {
    success(res, null, error.message)
  }
})

router.put('/vouchers/:id/status', rbacMiddleware('finance:voucher:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const { status } = req.body
    await financeService.updateVoucherStatus(id, status)
    success(res, null, '状态更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/vouchers/:id/audit', rbacMiddleware('finance:voucher:audit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const userId = req.user?.userId || 0
    await financeService.auditVoucher(id, userId)
    success(res, null, '审核成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/vouchers/:id/post', rbacMiddleware('finance:voucher:post'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const userId = req.user?.userId || 0
    await financeService.postVoucher(id, userId)
    success(res, null, '过账成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.delete('/vouchers/:id', rbacMiddleware('finance:voucher:delete'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await financeService.deleteVoucher(id)
    success(res, null, '删除成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/reports/income-expense-summary', rbacMiddleware('finance:report:view'), async (req: Request, res: Response): Promise<void> => {
  try {
    const startDate = req.query.startDate as string
    const endDate = req.query.endDate as string
    if (!startDate || !endDate) {
      fail(res, '请提供开始日期和结束日期')
      return
    }
    const data = await financeService.getIncomeExpenseSummary(startDate, endDate)
    success(res, data)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/reports/profit-statistics', rbacMiddleware('finance:report:view'), async (req: Request, res: Response): Promise<void> => {
  try {
    const startDate = req.query.startDate as string
    const endDate = req.query.endDate as string
    if (!startDate || !endDate) {
      fail(res, '请提供开始日期和结束日期')
      return
    }
    const data = await financeService.getProfitStatistics(startDate, endDate)
    success(res, data)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/reports/receivable-reconciliation', rbacMiddleware('finance:report:view'), async (req: Request, res: Response): Promise<void> => {
  try {
    const startDate = req.query.startDate as string
    const endDate = req.query.endDate as string
    if (!startDate || !endDate) {
      fail(res, '请提供开始日期和结束日期')
      return
    }
    const list = await financeService.getReceivableReconciliation(startDate, endDate)
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/reports/payable-reconciliation', rbacMiddleware('finance:report:view'), async (req: Request, res: Response): Promise<void> => {
  try {
    const startDate = req.query.startDate as string
    const endDate = req.query.endDate as string
    if (!startDate || !endDate) {
      fail(res, '请提供开始日期和结束日期')
      return
    }
    const list = await financeService.getPayableReconciliation(startDate, endDate)
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/ledger', rbacMiddleware('finance:ledger:view'), async (req: Request, res: Response): Promise<void> => {
  try {
    const startDate = req.query.startDate as string
    const endDate = req.query.endDate as string
    const list = await financeService.getFinanceLedger(startDate, endDate)
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

export default router
