import { query, queryOne, insert, update } from '../db.js'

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
  order_id: number
  receivable_date: string
  total_amount: number
  received_amount: number
  remaining_amount: number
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
  order_id: number
  payable_date: string
  total_amount: number
  paid_amount: number
  remaining_amount: number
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
  payment_date: string
  related_type: string
  related_id: number
  customer_id: number
  supplier_id: number
  bank_account_id: number
  amount: number
  payment_method: string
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
  const fields = Object.keys(data)
  const values = Object.values(data)
  const placeholders = fields.map(() => '?').join(', ')
  return insert(`INSERT INTO fin_bank_account (${fields.join(', ')}) VALUES (${placeholders})`, values)
}

export async function updateBankAccount(id: number, data: Partial<BankAccountRow>): Promise<number> {
  const fields = Object.keys(data).map(f => `${f} = ?`).join(', ')
  const values = [...Object.values(data), id]
  return update(`UPDATE fin_bank_account SET ${fields} WHERE id = ?`, values)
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
  const fields = Object.keys(data)
  const values = Object.values(data)
  const placeholders = fields.map(() => '?').join(', ')
  return insert(`INSERT INTO fin_account (${fields.join(', ')}) VALUES (${placeholders})`, values)
}

export async function updateFinanceAccount(id: number, data: Partial<FinanceAccountRow>): Promise<number> {
  const fields = Object.keys(data).map(f => `${f} = ?`).join(', ')
  const values = [...Object.values(data), id]
  return update(`UPDATE fin_account SET ${fields} WHERE id = ?`, values)
}

export async function softDeleteFinanceAccount(id: number): Promise<number> {
  return update('UPDATE fin_account SET is_deleted = 1 WHERE id = ?', [id])
}

export async function findAllReceivables(): Promise<ReceivableRow[]> {
  return query<ReceivableRow>(`
    SELECT r.*, c.customer_name, o.order_no 
    FROM fin_receivable r 
    LEFT JOIN sal_customer c ON r.customer_id = c.id 
    LEFT JOIN sal_sales_order o ON r.order_id = o.id 
    WHERE r.is_deleted = 0 
    ORDER BY r.created_at DESC
  `)
}

export async function findReceivableById(id: number): Promise<ReceivableRow | null> {
  return queryOne<ReceivableRow>('SELECT * FROM fin_receivable WHERE id = ? AND is_deleted = 0', [id])
}

export async function createReceivable(data: Partial<ReceivableRow>): Promise<number> {
  return insert(
    'INSERT INTO fin_receivable (receivable_no, customer_id, order_id, receivable_date, total_amount, received_amount, remaining_amount, status, remark) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [data.receivable_no, data.customer_id, data.order_id, data.receivable_date, data.total_amount, data.received_amount || 0, data.remaining_amount || data.total_amount, data.status || 1, data.remark]
  )
}

export async function updateReceivable(id: number, data: Partial<ReceivableRow>): Promise<number> {
  const fields = Object.keys(data).map(f => `${f} = ?`).join(', ')
  const values = [...Object.values(data), id]
  return update(`UPDATE fin_receivable SET ${fields} WHERE id = ?`, values)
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
    SELECT p.*, s.supplier_name, o.order_no 
    FROM fin_payable p 
    LEFT JOIN pur_supplier s ON p.supplier_id = s.id 
    LEFT JOIN pur_purchase_order o ON p.order_id = o.id 
    WHERE p.is_deleted = 0 
    ORDER BY p.created_at DESC
  `)
}

export async function findPayableById(id: number): Promise<PayableRow | null> {
  return queryOne<PayableRow>('SELECT * FROM fin_payable WHERE id = ? AND is_deleted = 0', [id])
}

export async function createPayable(data: Partial<PayableRow>): Promise<number> {
  return insert(
    'INSERT INTO fin_payable (payable_no, supplier_id, order_id, payable_date, total_amount, paid_amount, remaining_amount, status, remark) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [data.payable_no, data.supplier_id, data.order_id, data.payable_date, data.total_amount, data.paid_amount || 0, data.remaining_amount || data.total_amount, data.status || 1, data.remark]
  )
}

export async function updatePayable(id: number, data: Partial<PayableRow>): Promise<number> {
  const fields = Object.keys(data).map(f => `${f} = ?`).join(', ')
  const values = [...Object.values(data), id]
  return update(`UPDATE fin_payable SET ${fields} WHERE id = ?`, values)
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
    SELECT p.*, c.customer_name, s.supplier_name, b.account_name as bank_account_name
    FROM fin_payment p 
    LEFT JOIN sal_customer c ON p.customer_id = c.id 
    LEFT JOIN pur_supplier s ON p.supplier_id = s.id 
    LEFT JOIN fin_bank_account b ON p.bank_account_id = b.id 
    WHERE p.is_deleted = 0 
    ORDER BY p.created_at DESC
  `)
}

export async function findPaymentById(id: number): Promise<PaymentRow | null> {
  return queryOne<PaymentRow>('SELECT * FROM fin_payment WHERE id = ? AND is_deleted = 0', [id])
}

export async function createPayment(data: Partial<PaymentRow>): Promise<number> {
  return insert(
    'INSERT INTO fin_payment (payment_no, payment_type, payment_date, related_type, related_id, customer_id, supplier_id, bank_account_id, amount, payment_method, status, audited, remark) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)',
    [data.payment_no, data.payment_type, data.payment_date, data.related_type, data.related_id, data.customer_id, data.supplier_id, data.bank_account_id, data.amount, data.payment_method, data.status || 1, data.remark]
  )
}

export async function updatePayment(id: number, data: Partial<PaymentRow>): Promise<number> {
  const fields = Object.keys(data).map(f => `${f} = ?`).join(', ')
  const values = [...Object.values(data), id]
  return update(`UPDATE fin_payment SET ${fields} WHERE id = ?`, values)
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
  const fields = Object.keys(data)
  const values = Object.values(data)
  const placeholders = fields.map(() => '?').join(', ')
  return insert(`INSERT INTO fin_expense_category (${fields.join(', ')}) VALUES (${placeholders})`, values)
}

export async function updateExpenseCategory(id: number, data: Partial<ExpenseCategoryRow>): Promise<number> {
  const fields = Object.keys(data).map(f => `${f} = ?`).join(', ')
  const values = [...Object.values(data), id]
  return update(`UPDATE fin_expense_category SET ${fields} WHERE id = ?`, values)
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
  const expenseId = await insert(
    'INSERT INTO fin_expense (expense_no, title, applicant_id, dept_id, expense_date, total_amount, status, audited, remark) VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?)',
    [data.expense_no, data.title, data.applicant_id, data.dept_id, data.expense_date, data.total_amount, data.status || 1, data.remark]
  )
  for (const item of items) {
    await insert(
      'INSERT INTO fin_expense_item (expense_id, category_id, category_name, expense_date, amount, description) VALUES (?, ?, ?, ?, ?, ?)',
      [expenseId, item.category_id, item.category_name, item.expense_date, item.amount, item.description]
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
  return insert(
    'INSERT INTO fin_daily_expense (expense_no, title, category_id, expense_date, amount, payment_method, bank_account_id, status, audited, remark) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?)',
    [data.expense_no, data.title, data.category_id, data.expense_date, data.amount, data.payment_method, data.bank_account_id, data.status || 1, data.remark]
  )
}

export async function updateDailyExpense(id: number, data: Partial<DailyExpenseRow>): Promise<number> {
  const fields = Object.keys(data).map(f => `${f} = ?`).join(', ')
  const values = [...Object.values(data), id]
  return update(`UPDATE fin_daily_expense SET ${fields} WHERE id = ?`, values)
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
  const voucherId = await insert(
    'INSERT INTO fin_voucher (voucher_no, voucher_date, voucher_type, reference_no, total_debit, total_credit, status, posted, audited, remark) VALUES (?, ?, ?, ?, ?, ?, ?, 0, 0, ?)',
    [data.voucher_no, data.voucher_date, data.voucher_type, data.reference_no, data.total_debit, data.total_credit, data.status || 1, data.remark]
  )
  for (const item of items) {
    await insert(
      'INSERT INTO fin_voucher_item (voucher_id, account_id, account_code, account_name, summary, debit_amount, credit_amount) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [voucherId, item.account_id, item.account_code, item.account_name, item.summary, item.debit_amount, item.credit_amount]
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
