import request from '@/utils/request'

export function getReceivableList(params?: any) {
  return request({
    url: '/api/finance/receivables',
    method: 'get',
    params
  })
}

export function getReceivableById(id: number) {
  return request({
    url: `/api/finance/receivables/${id}`,
    method: 'get'
  })
}

export function createReceivable(data: any) {
  return request({
    url: '/api/finance/receivables',
    method: 'post',
    data
  })
}

export function updateReceivable(id: number, data: any) {
  return request({
    url: `/api/finance/receivables/${id}`,
    method: 'put',
    data
  })
}

export function deleteReceivable(id: number) {
  return request({
    url: `/api/finance/receivables/${id}`,
    method: 'delete'
  })
}

export function getPayableList(params?: any) {
  return request({
    url: '/api/finance/payables',
    method: 'get',
    params
  })
}

export function getPayableById(id: number) {
  return request({
    url: `/api/finance/payables/${id}`,
    method: 'get'
  })
}

export function createPayable(data: any) {
  return request({
    url: '/api/finance/payables',
    method: 'post',
    data
  })
}

export function updatePayable(id: number, data: any) {
  return request({
    url: `/api/finance/payables/${id}`,
    method: 'put',
    data
  })
}

export function deletePayable(id: number) {
  return request({
    url: `/api/finance/payables/${id}`,
    method: 'delete'
  })
}

export function getPaymentList(params?: any) {
  return request({
    url: '/api/finance/payments',
    method: 'get',
    params
  })
}

export function getPaymentById(id: number) {
  return request({
    url: `/api/finance/payments/${id}`,
    method: 'get'
  })
}

export function createPayment(data: any) {
  return request({
    url: '/api/finance/payments',
    method: 'post',
    data
  })
}

export function updatePayment(id: number, data: any) {
  return request({
    url: `/api/finance/payments/${id}`,
    method: 'put',
    data
  })
}

export function deletePayment(id: number) {
  return request({
    url: `/api/finance/payments/${id}`,
    method: 'delete'
  })
}

export function getExpenseCategoryList() {
  return request({
    url: '/api/finance/expense-categories',
    method: 'get'
  })
}

export function createExpenseCategory(data: any) {
  return request({
    url: '/api/finance/expense-categories',
    method: 'post',
    data
  })
}

export function updateExpenseCategory(id: number, data: any) {
  return request({
    url: `/api/finance/expense-categories/${id}`,
    method: 'put',
    data
  })
}

export function deleteExpenseCategory(id: number) {
  return request({
    url: `/api/finance/expense-categories/${id}`,
    method: 'delete'
  })
}

export function getExpenseList(params?: any) {
  return request({
    url: '/api/finance/expenses',
    method: 'get',
    params
  })
}

export function getExpenseById(id: number) {
  return request({
    url: `/api/finance/expenses/${id}`,
    method: 'get'
  })
}

export function createExpense(data: any) {
  return request({
    url: '/api/finance/expenses',
    method: 'post',
    data
  })
}

export function updateExpense(id: number, data: any) {
  return request({
    url: `/api/finance/expenses/${id}`,
    method: 'put',
    data
  })
}

export function updateExpenseStatus(id: number, status: number) {
  return request({
    url: `/api/finance/expenses/${id}/status`,
    method: 'put',
    data: { status }
  })
}

export function deleteExpense(id: number) {
  return request({
    url: `/api/finance/expenses/${id}`,
    method: 'delete'
  })
}

export function getDailyExpenseList(params?: any) {
  return request({
    url: '/api/finance/daily-expenses',
    method: 'get',
    params
  })
}

export function getDailyExpenseById(id: number) {
  return request({
    url: `/api/finance/daily-expenses/${id}`,
    method: 'get'
  })
}

export function createDailyExpense(data: any) {
  return request({
    url: '/api/finance/daily-expenses',
    method: 'post',
    data
  })
}

export function updateDailyExpense(id: number, data: any) {
  return request({
    url: `/api/finance/daily-expenses/${id}`,
    method: 'put',
    data
  })
}

export function deleteDailyExpense(id: number) {
  return request({
    url: `/api/finance/daily-expenses/${id}`,
    method: 'delete'
  })
}

export function getVoucherList(params?: any) {
  return request({
    url: '/api/finance/vouchers',
    method: 'get',
    params
  })
}

export function getVoucherById(id: number) {
  return request({
    url: `/api/finance/vouchers/${id}`,
    method: 'get'
  })
}

export function createVoucher(data: any, entries: any[]) {
  return request({
    url: '/api/finance/vouchers',
    method: 'post',
    data: { data, entries }
  })
}

export function updateVoucher(id: number, data: any, entries: any[]) {
  return request({
    url: `/api/finance/vouchers/${id}`,
    method: 'put',
    data: { data, entries }
  })
}

export function updateVoucherStatus(id: number, status: number) {
  return request({
    url: `/api/finance/vouchers/${id}/status`,
    method: 'put',
    data: { status }
  })
}

export function deleteVoucher(id: number) {
  return request({
    url: `/api/finance/vouchers/${id}`,
    method: 'delete'
  })
}

export function getFinanceReport(params?: any) {
  return request({
    url: '/api/finance/report',
    method: 'get',
    params
  })
}

export function getFinanceStats(params?: any) {
  return request({
    url: '/api/finance/stats',
    method: 'get',
    params
  })
}

export function getLedgerList(params?: any) {
  return request({
    url: '/api/finance/ledger',
    method: 'get',
    params
  })
}

export function getProfitStats(params?: any) {
  return request({
    url: '/api/finance/profit',
    method: 'get',
    params
  })
}
