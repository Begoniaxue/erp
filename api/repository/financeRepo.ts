import { query, queryOne, insert, update } from '../db.js'

function nvl(v: any): any {
  if (v === undefined || v === null || v === '') return null
  return v
}

const DATE_FIELDS = new Set([
  'receivable_date', 'due_date', 'payable_date', 'payment_date',
  'expense_date', 'voucher_date', 'audited_at', 'posted_at',
])

function nvlByField(field: string, v: any): any {
  if (DATE_FIELDS.has(field)) return nvlDate(v)
  return nvl(v)
}

function nvlDate(v: any): any {
  if (!v || v === '' || v === null || v === undefined) return null
  if (typeof v === 'string') {
    if (v.includes('T')) {
      return v.slice(0, 10)
    }
    if (v.length > 10 && v.match(/^\d{4}-\d{2}-\d{2}/)) {
      return v.slice(0, 10)
    }
  }
  if (v instanceof Date) {
    const y = v.getFullYear()
    const m = String(v.getMonth() + 1).padStart(2, '0')
    const d = String(v.getDate()).padStart(2, '0')
    return `${y}-${m}-${d}`
  }
  return v
}

function genNo(prefix: string): string {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const rand = Math.floor(Math.random() * 9000 + 1000)
  return `${prefix}${y}${m}${day}${rand}`
}

export interface BankAccountRow {
  id: number
  account_name: string
  bank_name: string
  account_no: string
  account_type: string
  currency: string
  balance: number
  status: number
  remark: string
  is_deleted: number
  created_at: string
  updated_at: string
}

export interface FinanceAccountRow {
  id: number
  account_code: string
  account_name: string
  parent_id: number
  account_level: number
  account_type: string
  balance_direction: string
  status: number
  remark: string
  is_deleted: number
  created_at: string
  updated_at: string
}

export interface ReceivableRow {
  id: number
  receivable_no: string
  customer_id: number
  customer_name: string
  order_id: number
  order_no: string
  receivable_date: string
  due_date: string
  total_amount: number
  received_amount: number
  paid_amount: number
  remaining_amount: number
  unpaid_amount: number
  status: number
  remark: string
  is_deleted: number
  created_at: string
  updated_at: string
}

export interface PayableRow {
  id: number
  payable_no: string
  supplier_id: number
  supplier_name: string
  order_id: number
  order_no: string
  payable_date: string
  due_date: string
  total_amount: number
  paid_amount: number
  remaining_amount: number
  unpaid_amount: number
  status: number
  remark: string
  is_deleted: number
  created_at: string
  updated_at: string
}

export interface PaymentRow {
  id: number
  payment_no: string
  payment_type: string
  type: number
  payment_date: string
  related_type: string
  related_id: number
  related_no: string
  partner_id: number
  partner_name: string
  customer_id: number
  supplier_id: number
  bank_account_id: number
  amount: number
  payment_method: string
  operator_id: number
  operator_name: string
  operator: string
  status: number
  audited: number
  audited_by: number
  audited_at: string
  remark: string
  is_deleted: number
  created_at: string
  updated_at: string
}

export interface ExpenseCategoryRow {
  id: number
  category_name: string
  parent_id: number
  sort: number
  status: number
  remark: string
  is_deleted: number
  created_at: string
  updated_at: string
}

export interface ExpenseRow {
  id: number
  expense_no: string
  title: string
  applicant_id: number
  dept_id: number
  expense_date: string
  total_amount: number
  status: number
  audited: number
  audited_by: number
  audited_at: string
  remark: string
  is_deleted: number
  created_at: string
  updated_at: string
}

export interface ExpenseItemRow {
  id: number
  expense_id: number
  category_id: number
  category_name: string
  expense_date: string
  amount: number
  description: string
}

export interface DailyExpenseRow {
  id: number
  expense_no: string
  title: string
  category_id: number
  expense_date: string
  amount: number
  payment_method: string
  bank_account_id: number
  payee: string
  operator_id: number
  operator_name: string
  status: number
  audited: number
  audited_by: number
  audited_at: string
  remark: string
  is_deleted: number
  created_at: string
  updated_at: string
}

export interface VoucherRow {
  id: number
  voucher_no: string
  voucher_date: string
  voucher_type: string
  reference_no: string
  total_debit: number
  total_credit: number
  status: number
  posted: number
  posted_by: number
  posted_at: string
  audited: number
  audited_by: number
  audited_at: string
  remark: string
  is_deleted: number
  created_at: string
  updated_at: string
}

export interface VoucherItemRow {
  id: number
  voucher_id: number
  account_id: number
  account_code: string
  account_name: string
  summary: string
  debit_amount: number
  credit_amount: number
}

export async function findAllBankAccounts(): Promise<BankAccountRow[]> {
  return query<BankAccountRow>('SELECT * FROM fin_bank_account WHERE is_deleted = 0 ORDER BY created_at DESC')
}

export async function findBankAccountById(id: number): Promise<BankAccountRow | null> {
  return queryOne<BankAccountRow>('SELECT * FROM fin_bank_account WHERE id = ? AND is_deleted = 0', [id])
}

export async function createBankAccount(data: Partial<BankAccountRow>): Promise<number> {
  const entries = Object.entries(data).filter(([, v]) => v !== undefined)
  const fields = entries.map(([k]) => k)
  const values = entries.map(([k, v]) => nvlByField(k, v))
  const placeholders = fields.map(() => '?').join(', ')
  return insert(`INSERT INTO fin_bank_account (${fields.join(', ')}) VALUES (${placeholders})`, values)
}

export async function updateBankAccount(id: number, data: Partial<BankAccountRow>): Promise<number> {
  const entries = Object.entries(data).filter(([, v]) => v !== undefined)
  const sets = entries.map(([k]) => `${k} = ?`).join(', ')
  if (!sets) return 0
  const values = entries.map(([k, v]) => nvlByField(k, v))
  values.push(id)
  return update(`UPDATE fin_bank_account SET ${sets} WHERE id = ?`, values)
}

export async function softDeleteBankAccount(id: number): Promise<number> {
  return update('UPDATE fin_bank_account SET is_deleted = 1 WHERE id = ?', [id])
}

export async function findAllFinanceAccounts(): Promise<FinanceAccountRow[]> {
  return query<FinanceAccountRow>('SELECT * FROM fin_account WHERE is_deleted = 0 ORDER BY account_code ASC')
}

export async function findFinanceAccountById(id: number): Promise<FinanceAccountRow | null> {
  return queryOne<FinanceAccountRow>('SELECT * FROM fin_account WHERE id = ? AND is_deleted = 0', [id])
}

export async function findFinanceAccountByCode(accountCode: string): Promise<FinanceAccountRow | null> {
  return queryOne<FinanceAccountRow>('SELECT * FROM fin_account WHERE account_code = ? AND is_deleted = 0', [accountCode])
}

export async function createFinanceAccount(data: Partial<FinanceAccountRow>): Promise<number> {
  const entries = Object.entries(data).filter(([, v]) => v !== undefined)
  const fields = entries.map(([k]) => k)
  const values = entries.map(([k, v]) => nvlByField(k, v))
  const placeholders = fields.map(() => '?').join(', ')
  return insert(`INSERT INTO fin_account (${fields.join(', ')}) VALUES (${placeholders})`, values)
}

export async function updateFinanceAccount(id: number, data: Partial<FinanceAccountRow>): Promise<number> {
  const entries = Object.entries(data).filter(([, v]) => v !== undefined)
  const sets = entries.map(([k]) => `${k} = ?`).join(', ')
  if (!sets) return 0
  const values = entries.map(([k, v]) => nvlByField(k, v))
  values.push(id)
  return update(`UPDATE fin_account SET ${sets} WHERE id = ?`, values)
}

export async function softDeleteFinanceAccount(id: number): Promise<number> {
  return update('UPDATE fin_account SET is_deleted = 1 WHERE id = ?', [id])
}

export async function findAllReceivables(): Promise<ReceivableRow[]> {
  return query<ReceivableRow>(`
    SELECT r.*, r.customer_name, r.order_no, r.remaining_amount as unpaid_amount, r.received_amount as paid_amount
    FROM fin_receivable r 
    WHERE r.is_deleted = 0 
    ORDER BY r.created_at DESC
  `)
}

export async function findReceivableById(id: number): Promise<ReceivableRow | null> {
  return queryOne<ReceivableRow>('SELECT * FROM fin_receivable WHERE id = ? AND is_deleted = 0', [id])
}

export async function createReceivable(data: Partial<ReceivableRow>): Promise<number> {
  const receivableNo = data.receivable_no || genNo('AR')
  const receivedAmount = data.received_amount ?? data.paid_amount ?? 0
  const totalAmount = data.total_amount ?? 0
  const remainingAmount = data.remaining_amount ?? data.unpaid_amount ?? (totalAmount - receivedAmount)
  return insert(
    'INSERT INTO fin_receivable (receivable_no, customer_id, customer_name, order_id, order_no, receivable_date, due_date, total_amount, received_amount, remaining_amount, status, remark) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [
      receivableNo,
      nvl(data.customer_id),
      nvl(data.customer_name),
      nvl(data.order_id),
      nvl(data.order_no),
      nvlDate(data.receivable_date || data.due_date),
      nvlDate(data.due_date || data.receivable_date),
      totalAmount,
      receivedAmount,
      remainingAmount,
      data.status || 1,
      nvl(data.remark)
    ]
  )
}

const RECEIVABLE_FIELD_MAP: Record<string, string> = {
  paid_amount: 'received_amount',
  unpaid_amount: 'remaining_amount',
}

const RECEIVABLE_EXCLUDE_FIELDS = new Set(['id', 'created_at', 'updated_at', 'is_deleted'])

export async function updateReceivable(id: number, data: Partial<ReceivableRow>): Promise<number> {
  const entries = Object.entries(data)
    .filter(([k, v]) => v !== undefined && !RECEIVABLE_EXCLUDE_FIELDS.has(k))
    .map(([k, v]) => {
      const actualKey = RECEIVABLE_FIELD_MAP[k] || k
      return [actualKey, v] as [string, any]
    })
  const sets = entries.map(([k]) => `${k} = ?`).join(', ')
  if (!sets) return 0
  const values = entries.map(([k, v]) => nvlByField(k, v))
  values.push(id)
  return update(`UPDATE fin_receivable SET ${sets} WHERE id = ?`, values)
}

export async function updateReceivableStatus(id: number, status: number): Promise<number> {
  return update('UPDATE fin_receivable SET status = ? WHERE id = ?', [status, id])
}

export async function updateReceivableAmount(id: number, receivedAmount: number): Promise<number> {
  return update('UPDATE fin_receivable SET received_amount = received_amount + ?, remaining_amount = total_amount - received_amount - ? WHERE id = ?', [receivedAmount, receivedAmount, id])
}

export async function softDeleteReceivable(id: number): Promise<number> {
  return update('UPDATE fin_receivable SET is_deleted = 1 WHERE id = ?', [id])
}

export async function findAllPayables(): Promise<PayableRow[]> {
  return query<PayableRow>(`
    SELECT p.*, p.supplier_name, p.order_no, p.remaining_amount as unpaid_amount
    FROM fin_payable p 
    WHERE p.is_deleted = 0 
    ORDER BY p.created_at DESC
  `)
}

export async function findPayableById(id: number): Promise<PayableRow | null> {
  return queryOne<PayableRow>('SELECT * FROM fin_payable WHERE id = ? AND is_deleted = 0', [id])
}

export async function createPayable(data: Partial<PayableRow>): Promise<number> {
  const payableNo = data.payable_no || genNo('AP')
  const paidAmount = data.paid_amount ?? 0
  const totalAmount = data.total_amount ?? 0
  const remainingAmount = data.remaining_amount ?? (totalAmount - paidAmount)
  return insert(
    'INSERT INTO fin_payable (payable_no, supplier_id, supplier_name, order_id, order_no, payable_date, due_date, total_amount, paid_amount, remaining_amount, status, remark) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [
      payableNo,
      nvl(data.supplier_id),
      nvl(data.supplier_name),
      nvl(data.order_id),
      nvl(data.order_no),
      nvlDate(data.payable_date || data.due_date),
      nvlDate(data.due_date || data.payable_date),
      totalAmount,
      paidAmount,
      remainingAmount,
      data.status || 1,
      nvl(data.remark)
    ]
  )
}

const PAYABLE_FIELD_MAP: Record<string, string> = {
  unpaid_amount: 'remaining_amount',
}

const PAYABLE_EXCLUDE_FIELDS = new Set(['id', 'created_at', 'updated_at', 'is_deleted'])

export async function updatePayable(id: number, data: Partial<PayableRow>): Promise<number> {
  const entries = Object.entries(data)
    .filter(([k, v]) => v !== undefined && !PAYABLE_EXCLUDE_FIELDS.has(k))
    .map(([k, v]) => {
      const actualKey = PAYABLE_FIELD_MAP[k] || k
      return [actualKey, v] as [string, any]
    })
  const sets = entries.map(([k]) => `${k} = ?`).join(', ')
  if (!sets) return 0
  const values = entries.map(([k, v]) => nvlByField(k, v))
  values.push(id)
  return update(`UPDATE fin_payable SET ${sets} WHERE id = ?`, values)
}

export async function updatePayableStatus(id: number, status: number): Promise<number> {
  return update('UPDATE fin_payable SET status = ? WHERE id = ?', [status, id])
}

export async function updatePayableAmount(id: number, paidAmount: number): Promise<number> {
  return update('UPDATE fin_payable SET paid_amount = paid_amount + ?, remaining_amount = total_amount - paid_amount - ? WHERE id = ?', [paidAmount, paidAmount, id])
}

export async function softDeletePayable(id: number): Promise<number> {
  return update('UPDATE fin_payable SET is_deleted = 1 WHERE id = ?', [id])
}

export async function findAllPayments(): Promise<PaymentRow[]> {
  return query<PaymentRow>(`
    SELECT p.*, p.partner_name, p.related_no, p.operator_name as operator,
      CASE p.payment_type
        WHEN 'receive' THEN 1
        WHEN 'pay' THEN 2
        WHEN 'pre_receive' THEN 3
        WHEN 'pre_pay' THEN 4
        ELSE NULL
      END as type,
      b.account_name as bank_account_name
    FROM fin_payment p 
    LEFT JOIN fin_bank_account b ON p.bank_account_id = b.id 
    WHERE p.is_deleted = 0 
    ORDER BY p.created_at DESC
  `)
}

export async function findPaymentById(id: number): Promise<PaymentRow | null> {
  return queryOne<PaymentRow>('SELECT * FROM fin_payment WHERE id = ? AND is_deleted = 0', [id])
}

export async function createPayment(data: Partial<PaymentRow>): Promise<number> {
  const paymentNo = data.payment_no || genNo('PAY')
  let paymentType = data.payment_type
  if (!paymentType && data.type !== undefined) {
    paymentType = data.type === 1 ? 'receive' : data.type === 2 ? 'pay' : data.type === 3 ? 'pre_receive' : 'pre_pay'
  }
  return insert(
    'INSERT INTO fin_payment (payment_no, payment_type, payment_date, related_type, related_id, related_no, partner_id, partner_name, customer_id, supplier_id, bank_account_id, amount, payment_method, operator_id, operator_name, status, audited, remark) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)',
    [
      paymentNo,
      nvl(paymentType),
      nvlDate(data.payment_date),
      nvl(data.related_type),
      nvl(data.related_id),
      nvl(data.related_no),
      nvl(data.partner_id),
      nvl(data.partner_name),
      nvl(data.customer_id),
      nvl(data.supplier_id),
      nvl(data.bank_account_id),
      data.amount ?? 0,
      nvl(data.payment_method),
      nvl(data.operator_id),
      nvl(data.operator_name || data.operator),
      data.status || 1,
      nvl(data.remark)
    ]
  )
}

const PAYMENT_FIELD_MAP: Record<string, string> = {
  type: 'payment_type',
  operator: 'operator_name',
}

const PAYMENT_EXCLUDE_FIELDS = new Set(['id', 'created_at', 'updated_at', 'is_deleted'])

function mapPaymentType(key: string, value: any): any {
  if (key === 'payment_type' && typeof value === 'number') {
    const typeMap: Record<number, string> = {
      1: 'receive',
      2: 'pay',
      3: 'pre_receive',
      4: 'pre_pay',
    }
    return typeMap[value] || value
  }
  return value
}

export async function updatePayment(id: number, data: Partial<PaymentRow>): Promise<number> {
  const entries = Object.entries(data)
    .filter(([k, v]) => v !== undefined && !PAYMENT_EXCLUDE_FIELDS.has(k))
    .map(([k, v]) => {
      let actualKey = PAYMENT_FIELD_MAP[k] || k
      let actualValue = mapPaymentType(actualKey, v)
      return [actualKey, actualValue] as [string, any]
    })
  const sets = entries.map(([k]) => `${k} = ?`).join(', ')
  if (!sets) return 0
  const values = entries.map(([k, v]) => nvlByField(k, v))
  values.push(id)
  return update(`UPDATE fin_payment SET ${sets} WHERE id = ?`, values)
}

export async function auditPayment(id: number, auditedBy: number, auditedAt: string): Promise<number> {
  return update('UPDATE fin_payment SET audited = 1, audited_by = ?, audited_at = ?, status = 2 WHERE id = ? AND audited = 0', [auditedBy, auditedAt, id])
}

export async function softDeletePayment(id: number): Promise<number> {
  return update('UPDATE fin_payment SET is_deleted = 1 WHERE id = ?', [id])
}

export async function findAllExpenseCategories(): Promise<ExpenseCategoryRow[]> {
  return query<ExpenseCategoryRow>('SELECT * FROM fin_expense_category WHERE is_deleted = 0 ORDER BY sort ASC, created_at DESC')
}

export async function findExpenseCategoryById(id: number): Promise<ExpenseCategoryRow | null> {
  return queryOne<ExpenseCategoryRow>('SELECT * FROM fin_expense_category WHERE id = ? AND is_deleted = 0', [id])
}

export async function createExpenseCategory(data: Partial<ExpenseCategoryRow>): Promise<number> {
  const entries = Object.entries(data).filter(([, v]) => v !== undefined)
  const fields = entries.map(([k]) => k)
  const values = entries.map(([k, v]) => nvlByField(k, v))
  const placeholders = fields.map(() => '?').join(', ')
  return insert(`INSERT INTO fin_expense_category (${fields.join(', ')}) VALUES (${placeholders})`, values)
}

export async function updateExpenseCategory(id: number, data: Partial<ExpenseCategoryRow>): Promise<number> {
  const entries = Object.entries(data).filter(([, v]) => v !== undefined)
  const sets = entries.map(([k]) => `${k} = ?`).join(', ')
  if (!sets) return 0
  const values = entries.map(([k, v]) => nvlByField(k, v))
  values.push(id)
  return update(`UPDATE fin_expense_category SET ${sets} WHERE id = ?`, values)
}

export async function softDeleteExpenseCategory(id: number): Promise<number> {
  return update('UPDATE fin_expense_category SET is_deleted = 1 WHERE id = ?', [id])
}

export async function findAllExpenses(): Promise<ExpenseRow[]> {
  return query<ExpenseRow>(`
    SELECT e.*, u.username as applicant_name, d.dept_name 
    FROM fin_expense e 
    LEFT JOIN sys_user u ON e.applicant_id = u.id 
    LEFT JOIN sys_dept d ON e.dept_id = d.id 
    WHERE e.is_deleted = 0 
    ORDER BY e.created_at DESC
  `)
}

export async function findExpenseById(id: number): Promise<ExpenseRow | null> {
  return queryOne<ExpenseRow>('SELECT * FROM fin_expense WHERE id = ? AND is_deleted = 0', [id])
}

export async function findExpenseItems(expenseId: number): Promise<ExpenseItemRow[]> {
  return query<ExpenseItemRow>('SELECT * FROM fin_expense_item WHERE expense_id = ?', [expenseId])
}

export async function createExpense(data: Partial<ExpenseRow>, items: ExpenseItemRow[]): Promise<number> {
  const expenseNo = data.expense_no || genNo('EXP')
  const expenseId = await insert(
    'INSERT INTO fin_expense (expense_no, title, applicant_id, dept_id, expense_date, total_amount, status, audited, remark) VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?)',
    [
      expenseNo,
      data.title,
      nvl(data.applicant_id),
      nvl(data.dept_id),
      nvlDate(data.expense_date),
      data.total_amount ?? 0,
      data.status || 1,
      nvl(data.remark)
    ]
  )
  for (const item of items) {
    await insert(
      'INSERT INTO fin_expense_item (expense_id, category_id, category_name, expense_date, amount, description) VALUES (?, ?, ?, ?, ?, ?)',
      [expenseId, nvl(item.category_id), nvl(item.category_name), nvlDate(item.expense_date), item.amount ?? 0, nvl(item.description)]
    )
  }
  return expenseId
}

export async function updateExpenseStatus(id: number, status: number): Promise<number> {
  return update('UPDATE fin_expense SET status = ? WHERE id = ?', [status, id])
}

export async function auditExpense(id: number, auditedBy: number, auditedAt: string): Promise<number> {
  return update('UPDATE fin_expense SET audited = 1, audited_by = ?, audited_at = ?, status = 2 WHERE id = ? AND audited = 0', [auditedBy, auditedAt, id])
}

export async function softDeleteExpense(id: number): Promise<number> {
  return update('UPDATE fin_expense SET is_deleted = 1 WHERE id = ?', [id])
}

export async function findAllDailyExpenses(): Promise<DailyExpenseRow[]> {
  return query<DailyExpenseRow>(`
    SELECT d.*, c.category_name, b.account_name as bank_account_name 
    FROM fin_daily_expense d 
    LEFT JOIN fin_expense_category c ON d.category_id = c.id 
    LEFT JOIN fin_bank_account b ON d.bank_account_id = b.id 
    WHERE d.is_deleted = 0 
    ORDER BY d.created_at DESC
  `)
}

export async function findDailyExpenseById(id: number): Promise<DailyExpenseRow | null> {
  return queryOne<DailyExpenseRow>('SELECT * FROM fin_daily_expense WHERE id = ? AND is_deleted = 0', [id])
}

export async function createDailyExpense(data: Partial<DailyExpenseRow>): Promise<number> {
  const expenseNo = data.expense_no || genNo('DE')
  const payee = (data as any).recipient || data.payee
  const operatorName = (data as any).operator || data.operator_name
  return insert(
    'INSERT INTO fin_daily_expense (expense_no, title, category_id, expense_date, amount, payment_method, bank_account_id, payee, operator_id, operator_name, status, audited, remark) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)',
    [
      expenseNo,
      data.title,
      nvl(data.category_id),
      nvlDate(data.expense_date),
      data.amount ?? 0,
      nvl(data.payment_method),
      nvl(data.bank_account_id),
      nvl(payee),
      nvl(data.operator_id),
      nvl(operatorName),
      data.status || 1,
      nvl(data.remark)
    ]
  )
}

const DAILY_EXPENSE_FIELD_MAP: Record<string, string> = {
  recipient: 'payee',
  operator: 'operator_name',
}

const DAILY_EXPENSE_EXCLUDE_FIELDS = new Set(['id', 'created_at', 'updated_at', 'is_deleted', 'category_name', 'bank_account_name'])

export async function updateDailyExpense(id: number, data: Partial<DailyExpenseRow>): Promise<number> {
  const entries = Object.entries(data)
    .filter(([k, v]) => v !== undefined && !DAILY_EXPENSE_EXCLUDE_FIELDS.has(k))
    .map(([k, v]) => {
      const actualKey = DAILY_EXPENSE_FIELD_MAP[k] || k
      return [actualKey, v] as [string, any]
    })
  const sets = entries.map(([k]) => `${k} = ?`).join(', ')
  if (!sets) return 0
  const values = entries.map(([k, v]) => nvlByField(k, v))
  values.push(id)
  return update(`UPDATE fin_daily_expense SET ${sets} WHERE id = ?`, values)
}

export async function updateDailyExpenseStatus(id: number, status: number): Promise<number> {
  return update('UPDATE fin_daily_expense SET status = ? WHERE id = ?', [status, id])
}

export async function auditDailyExpense(id: number, auditedBy: number, auditedAt: string): Promise<number> {
  return update('UPDATE fin_daily_expense SET audited = 1, audited_by = ?, audited_at = ?, status = 2 WHERE id = ? AND audited = 0', [auditedBy, auditedAt, id])
}

export async function softDeleteDailyExpense(id: number): Promise<number> {
  return update('UPDATE fin_daily_expense SET is_deleted = 1 WHERE id = ?', [id])
}

export async function findAllVouchers(): Promise<VoucherRow[]> {
  return query<VoucherRow>('SELECT * FROM fin_voucher WHERE is_deleted = 0 ORDER BY created_at DESC')
}

export async function findVoucherById(id: number): Promise<VoucherRow | null> {
  return queryOne<VoucherRow>('SELECT * FROM fin_voucher WHERE id = ? AND is_deleted = 0', [id])
}

export async function findVoucherItems(voucherId: number): Promise<VoucherItemRow[]> {
  return query<VoucherItemRow>('SELECT * FROM fin_voucher_item WHERE voucher_id = ?', [voucherId])
}

export async function createVoucher(data: Partial<VoucherRow>, items: VoucherItemRow[]): Promise<number> {
  const voucherNo = data.voucher_no || genNo('V')
  const voucherId = await insert(
    'INSERT INTO fin_voucher (voucher_no, voucher_date, voucher_type, reference_no, total_debit, total_credit, status, posted, audited, remark) VALUES (?, ?, ?, ?, ?, ?, ?, 0, 0, ?)',
    [
      voucherNo,
      nvlDate(data.voucher_date),
      nvl(data.voucher_type),
      nvl(data.reference_no),
      nvl(data.total_debit),
      nvl(data.total_credit),
      data.status || 1,
      nvl(data.remark)
    ]
  )
  for (const item of items) {
    await insert(
      'INSERT INTO fin_voucher_item (voucher_id, account_id, account_code, account_name, summary, debit_amount, credit_amount) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [voucherId, nvl(item.account_id), nvl(item.account_code), nvl(item.account_name), nvl(item.summary), nvl(item.debit_amount), nvl(item.credit_amount)]
    )
  }
  return voucherId
}

export async function updateVoucherStatus(id: number, status: number): Promise<number> {
  return update('UPDATE fin_voucher SET status = ? WHERE id = ?', [status, id])
}

export async function auditVoucher(id: number, auditedBy: number, auditedAt: string): Promise<number> {
  return update('UPDATE fin_voucher SET audited = 1, audited_by = ?, audited_at = ? WHERE id = ? AND audited = 0', [auditedBy, auditedAt, id])
}

export async function postVoucher(id: number, postedBy: number, postedAt: string): Promise<number> {
  return update('UPDATE fin_voucher SET posted = 1, posted_by = ?, posted_at = ?, status = 3 WHERE id = ? AND posted = 0', [postedBy, postedAt, id])
}

export async function softDeleteVoucher(id: number): Promise<number> {
  return update('UPDATE fin_voucher SET is_deleted = 1 WHERE id = ?', [id])
}

export async function getIncomeExpenseSummary(startDate: string, endDate: string): Promise<any> {
  const result = await queryOne<any>(`
    SELECT
      COALESCE(SUM(CASE WHEN p.payment_type IN ('receive', 'pre_receive') AND p.audited = 1 THEN p.amount ELSE 0 END), 0) as total_income,
      COALESCE(SUM(CASE WHEN p.payment_type IN ('pay', 'pre_pay') AND p.audited = 1 THEN p.amount ELSE 0 END), 0) as total_expense,
      COALESCE(SUM(CASE WHEN d.audited = 1 THEN d.amount ELSE 0 END), 0) as daily_expense
    FROM fin_payment p
    LEFT JOIN fin_daily_expense d ON d.is_deleted = 0
    WHERE p.is_deleted = 0
      AND p.payment_date BETWEEN ? AND ?
  `, [startDate, endDate])
  return result
}

export async function getProfitStatistics(startDate: string, endDate: string): Promise<any> {
  const result = await queryOne<any>(`
    SELECT
      COALESCE(SUM(CASE WHEN p.payment_type IN ('receive') AND p.audited = 1 THEN p.amount ELSE 0 END), 0) as sales_income,
      COALESCE(SUM(CASE WHEN p.payment_type IN ('pay') AND p.audited = 1 THEN p.amount ELSE 0 END), 0) as purchase_cost,
      COALESCE(SUM(CASE WHEN d.audited = 1 THEN d.amount ELSE 0 END), 0) as daily_cost,
      COALESCE(SUM(CASE WHEN e.audited = 1 THEN e.total_amount ELSE 0 END), 0) as expense_cost
    FROM fin_payment p
    LEFT JOIN fin_daily_expense d ON d.is_deleted = 0 AND d.expense_date BETWEEN ? AND ?
    LEFT JOIN fin_expense e ON e.is_deleted = 0 AND e.expense_date BETWEEN ? AND ?
    WHERE p.is_deleted = 0
      AND p.payment_date BETWEEN ? AND ?
  `, [startDate, endDate, startDate, endDate, startDate, endDate])
  return result
}

export async function getReceivableReconciliation(startDate: string, endDate: string): Promise<any[]> {
  return query<any>(`
    SELECT
      r.id,
      r.receivable_no,
      c.customer_name,
      r.receivable_date,
      r.total_amount,
      r.received_amount,
      r.remaining_amount,
      r.status
    FROM fin_receivable r
    LEFT JOIN sal_customer c ON r.customer_id = c.id
    WHERE r.is_deleted = 0
      AND r.receivable_date BETWEEN ? AND ?
    ORDER BY r.receivable_date DESC
  `, [startDate, endDate])
}

export async function getPayableReconciliation(startDate: string, endDate: string): Promise<any[]> {
  return query<any>(`
    SELECT
      p.id,
      p.payable_no,
      s.supplier_name,
      p.payable_date,
      p.total_amount,
      p.paid_amount,
      p.remaining_amount,
      p.status
    FROM fin_payable p
    LEFT JOIN pur_supplier s ON p.supplier_id = s.id
    WHERE p.is_deleted = 0
      AND p.payable_date BETWEEN ? AND ?
    ORDER BY p.payable_date DESC
  `, [startDate, endDate])
}

export async function getFinanceLedger(startDate?: string, endDate?: string): Promise<any[]> {
  let dateCondition = ''
  const params: any[] = []
  if (startDate && endDate) {
    dateCondition = 'WHERE ledger_date BETWEEN ? AND ?'
    params.push(startDate, endDate)
  }

  return query<any>(`
    SELECT * FROM (
      SELECT
        CONCAT('P', p.id) as id,
        p.payment_date as ledger_date,
        CASE p.payment_type
          WHEN 'receive' THEN 1
          WHEN 'pre_receive' THEN 1
          ELSE 2
        END as type,
        CASE p.payment_type
          WHEN 'receive' THEN 1
          WHEN 'pre_receive' THEN 3
          WHEN 'pay' THEN 4
          WHEN 'pre_pay' THEN 4
          ELSE 9
        END as category_id,
        CASE p.payment_type
          WHEN 'receive' THEN '销售收入'
          WHEN 'pre_receive' THEN '其他收入'
          WHEN 'pay' THEN '采购支出'
          WHEN 'pre_pay' THEN '采购支出'
          ELSE '其他'
        END as category_name,
        p.remark as summary,
        COALESCE(p.partner_name, p.customer_id, p.supplier_id, '') as partner,
        p.related_no,
        p.amount,
        0 as balance,
        COALESCE(p.operator_name, '') as operator,
        p.remark
      FROM fin_payment p
      WHERE p.is_deleted = 0

      UNION ALL

      SELECT
        CONCAT('D', d.id) as id,
        d.expense_date as ledger_date,
        2 as type,
        COALESCE(d.category_id, 9) as category_id,
        COALESCE(c.category_name, '其他支出') as category_name,
        d.title as summary,
        '' as partner,
        d.expense_no as related_no,
        d.amount,
        0 as balance,
        COALESCE(d.operator_name, '') as operator,
        d.remark
      FROM fin_daily_expense d
      LEFT JOIN fin_expense_category c ON d.category_id = c.id
      WHERE d.is_deleted = 0

      UNION ALL

      SELECT
        CONCAT('E', e.id) as id,
        e.expense_date as ledger_date,
        2 as type,
        6 as category_id,
        '运营费用' as category_name,
        e.title as summary,
        COALESCE(e.applicant_name, '') as partner,
        e.expense_no as related_no,
        e.total_amount as amount,
        0 as balance,
        COALESCE(e.applicant_name, '') as operator,
        e.description as remark
      FROM fin_expense e
      WHERE e.is_deleted = 0
    ) as combined
    ${dateCondition}
    ORDER BY ledger_date DESC
  `, params)
}
