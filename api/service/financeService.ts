import * as financeRepo from '../repository/financeRepo.js'

export async function getBankAccountList() {
  return financeRepo.findAllBankAccounts()
}

export async function getBankAccountById(id: number) {
  return financeRepo.findBankAccountById(id)
}

export async function createBankAccount(data: any) {
  return financeRepo.createBankAccount(data)
}

export async function updateBankAccount(id: number, data: any) {
  return financeRepo.updateBankAccount(id, data)
}

export async function deleteBankAccount(id: number) {
  return financeRepo.softDeleteBankAccount(id)
}

export async function getFinanceAccountList() {
  return financeRepo.findAllFinanceAccounts()
}

export async function getFinanceAccountById(id: number) {
  return financeRepo.findFinanceAccountById(id)
}

export async function createFinanceAccount(data: any) {
  const existing = await financeRepo.findFinanceAccountByCode(data.account_code)
  if (existing) {
    throw new Error('科目编码已存在')
  }
  return financeRepo.createFinanceAccount(data)
}

export async function updateFinanceAccount(id: number, data: any) {
  return financeRepo.updateFinanceAccount(id, data)
}

export async function deleteFinanceAccount(id: number) {
  return financeRepo.softDeleteFinanceAccount(id)
}

export async function getReceivableList() {
  return financeRepo.findAllReceivables()
}

export async function getReceivableById(id: number) {
  return financeRepo.findReceivableById(id)
}

export async function createReceivable(data: any) {
  if (!data.customer_name || !String(data.customer_name).trim()) {
    throw new Error('请输入客户名称')
  }
  if (data.total_amount === undefined || data.total_amount === null || data.total_amount === '') {
    throw new Error('请输入应收金额')
  }
  return financeRepo.createReceivable(data)
}

export async function updateReceivable(id: number, data: any) {
  return financeRepo.updateReceivable(id, data)
}

export async function updateReceivableStatus(id: number, status: number) {
  return financeRepo.updateReceivableStatus(id, status)
}

export async function deleteReceivable(id: number) {
  return financeRepo.softDeleteReceivable(id)
}

export async function getPayableList() {
  return financeRepo.findAllPayables()
}

export async function getPayableById(id: number) {
  return financeRepo.findPayableById(id)
}

export async function createPayable(data: any) {
  if (!data.supplier_name || !String(data.supplier_name).trim()) {
    throw new Error('请输入供应商名称')
  }
  if (data.total_amount === undefined || data.total_amount === null || data.total_amount === '') {
    throw new Error('请输入应付金额')
  }
  return financeRepo.createPayable(data)
}

export async function updatePayable(id: number, data: any) {
  return financeRepo.updatePayable(id, data)
}

export async function updatePayableStatus(id: number, status: number) {
  return financeRepo.updatePayableStatus(id, status)
}

export async function deletePayable(id: number) {
  return financeRepo.softDeletePayable(id)
}

export async function getPaymentList() {
  return financeRepo.findAllPayments()
}

export async function getPaymentById(id: number) {
  return financeRepo.findPaymentById(id)
}

export async function createPayment(data: any) {
  if (!data.partner_name && !data.customer_id && !data.supplier_id) {
    if (!data.partner_name || !String(data.partner_name).trim()) {
      throw new Error('请输入往来单位')
    }
  }
  if (data.amount === undefined || data.amount === null || data.amount === '') {
    throw new Error('请输入金额')
  }
  if (!data.payment_date) {
    throw new Error('请选择收付日期')
  }
  if (!data.payment_method) {
    throw new Error('请选择支付方式')
  }
  const paymentId = await financeRepo.createPayment(data)
  if (data.payment_type === 'receive' && data.related_id) {
    await financeRepo.updateReceivableAmount(data.related_id, data.amount)
  } else if (data.payment_type === 'pay' && data.related_id) {
    await financeRepo.updatePayableAmount(data.related_id, data.amount)
  } else if (data.type === 1 && data.related_id) {
    await financeRepo.updateReceivableAmount(data.related_id, data.amount)
  } else if (data.type === 2 && data.related_id) {
    await financeRepo.updatePayableAmount(data.related_id, data.amount)
  }
  return paymentId
}

export async function updatePayment(id: number, data: any) {
  return financeRepo.updatePayment(id, data)
}

export async function auditPayment(id: number, auditedBy: number) {
  const now = new Date().toISOString().slice(0, 19).replace('T', ' ')
  return financeRepo.auditPayment(id, auditedBy, now)
}

export async function deletePayment(id: number) {
  return financeRepo.softDeletePayment(id)
}

export async function getExpenseCategoryList() {
  return financeRepo.findAllExpenseCategories()
}

export async function getExpenseCategoryById(id: number) {
  return financeRepo.findExpenseCategoryById(id)
}

export async function createExpenseCategory(data: any) {
  return financeRepo.createExpenseCategory(data)
}

export async function updateExpenseCategory(id: number, data: any) {
  return financeRepo.updateExpenseCategory(id, data)
}

export async function deleteExpenseCategory(id: number) {
  return financeRepo.softDeleteExpenseCategory(id)
}

export async function getExpenseList() {
  return financeRepo.findAllExpenses()
}

export async function getExpenseById(id: number) {
  const expense = await financeRepo.findExpenseById(id)
  if (!expense) return null
  const items = await financeRepo.findExpenseItems(id)
  return { ...expense, items }
}

export async function createExpense(data: any, items: any[]) {
  if (!data.title || !String(data.title).trim()) {
    throw new Error('请输入报销标题')
  }
  if (data.total_amount === undefined || data.total_amount === null || data.total_amount === '') {
    throw new Error('请输入报销总金额')
  }
  if (!data.expense_date) {
    throw new Error('请选择报销日期')
  }
  return financeRepo.createExpense(data, items)
}

export async function updateExpenseStatus(id: number, status: number) {
  return financeRepo.updateExpenseStatus(id, status)
}

export async function auditExpense(id: number, auditedBy: number) {
  const now = new Date().toISOString().slice(0, 19).replace('T', ' ')
  return financeRepo.auditExpense(id, auditedBy, now)
}

export async function deleteExpense(id: number) {
  return financeRepo.softDeleteExpense(id)
}

export async function getDailyExpenseList() {
  return financeRepo.findAllDailyExpenses()
}

export async function getDailyExpenseById(id: number) {
  return financeRepo.findDailyExpenseById(id)
}

export async function createDailyExpense(data: any) {
  if (!data.title || !String(data.title).trim()) {
    throw new Error('请输入支出标题')
  }
  if (data.amount === undefined || data.amount === null || data.amount === '') {
    throw new Error('请输入金额')
  }
  if (!data.expense_date) {
    throw new Error('请选择支出日期')
  }
  return financeRepo.createDailyExpense(data)
}

export async function updateDailyExpense(id: number, data: any) {
  return financeRepo.updateDailyExpense(id, data)
}

export async function updateDailyExpenseStatus(id: number, status: number) {
  return financeRepo.updateDailyExpenseStatus(id, status)
}

export async function auditDailyExpense(id: number, auditedBy: number) {
  const now = new Date().toISOString().slice(0, 19).replace('T', ' ')
  return financeRepo.auditDailyExpense(id, auditedBy, now)
}

export async function deleteDailyExpense(id: number) {
  return financeRepo.softDeleteDailyExpense(id)
}

export async function getVoucherList() {
  return financeRepo.findAllVouchers()
}

export async function getVoucherById(id: number) {
  const voucher = await financeRepo.findVoucherById(id)
  if (!voucher) return null
  const items = await financeRepo.findVoucherItems(id)
  return { ...voucher, items }
}

export async function createVoucher(data: any, items: any[]) {
  return financeRepo.createVoucher(data, items)
}

export async function updateVoucherStatus(id: number, status: number) {
  return financeRepo.updateVoucherStatus(id, status)
}

export async function auditVoucher(id: number, auditedBy: number) {
  const now = new Date().toISOString().slice(0, 19).replace('T', ' ')
  return financeRepo.auditVoucher(id, auditedBy, now)
}

export async function postVoucher(id: number, postedBy: number) {
  const now = new Date().toISOString().slice(0, 19).replace('T', ' ')
  return financeRepo.postVoucher(id, postedBy, now)
}

export async function deleteVoucher(id: number) {
  return financeRepo.softDeleteVoucher(id)
}

export async function getIncomeExpenseSummary(startDate: string, endDate: string) {
  return financeRepo.getIncomeExpenseSummary(startDate, endDate)
}

export async function getProfitStatistics(startDate: string, endDate: string) {
  return financeRepo.getProfitStatistics(startDate, endDate)
}

export async function getReceivableReconciliation(startDate: string, endDate: string) {
  return financeRepo.getReceivableReconciliation(startDate, endDate)
}

export async function getPayableReconciliation(startDate: string, endDate: string) {
  return financeRepo.getPayableReconciliation(startDate, endDate)
}

export async function getFinanceLedger(startDate?: string, endDate?: string) {
  return financeRepo.getFinanceLedger(startDate, endDate)
}
