import { query, queryOne, insert, update } from '../db.js'
import { getCurrentISOString } from '../utils/date.js'

export interface ReportTemplateRow {
  id: number
  template_name: string
  template_type: string
  report_type: string
  layout_config: string
  chart_config: string
  is_default: number
  created_by: number
  is_deleted: number
  created_at: string
  updated_at: string
}

export interface QueryConditionRow {
  id: number
  condition_name: string
  report_type: string
  condition_data: string
  created_by: number
  is_deleted: number
  created_at: string
  updated_at: string
}

export interface TodoAlertRow {
  id: number
  alert_type: string
  alert_title: string
  alert_content: string
  alert_level: number
  related_type: string
  related_id: number
  related_no: string
  status: number
  handled_by: number
  handled_at: string
  handled_remark: string
  is_deleted: number
  created_at: string
  updated_at: string
}

export async function getDashboardStats(filters: any = {}): Promise<any> {
  const { startDate, endDate, deptId, productId, employeeId } = filters

  let dateCondition = '1=1'
  let finDateCondition = '1=1'
  const params: any[] = []
  const finParams: any[] = []

  if (startDate && endDate) {
    dateCondition = 'DATE(created_at) BETWEEN ? AND ?'
    finDateCondition = 'DATE(payment_date) BETWEEN ? AND ?'
    params.push(startDate, endDate)
    finParams.push(startDate, endDate)
  }

  const result = await queryOne(`
    SELECT
      (SELECT COALESCE(SUM(total_amount), 0) FROM sal_sales_order WHERE is_deleted = 0 AND status >= 2 AND ${dateCondition}) as total_revenue,
      (SELECT COUNT(*) FROM sal_sales_order WHERE is_deleted = 0 AND ${dateCondition}) as sales_order_count,
      (SELECT COUNT(*) FROM pur_purchase_order WHERE is_deleted = 0 AND ${dateCondition}) as purchase_order_count,
      (SELECT COALESCE(SUM(quantity), 0) FROM inv_stock WHERE is_deleted = 0) as total_inventory,
      (SELECT COALESCE(SUM(total_amount), 0) FROM pur_purchase_order WHERE is_deleted = 0 AND status >= 2 AND ${dateCondition}) as total_purchase_amount,
      (SELECT COUNT(*) FROM mrp_work_order WHERE is_deleted = 0 AND ${dateCondition}) as production_order_count,
      (SELECT COALESCE(SUM(CASE WHEN payment_type IN ('receive', 'pre_receive') AND audited = 1 THEN amount ELSE 0 END), 0) FROM fin_payment WHERE is_deleted = 0 AND ${finDateCondition}) as total_income,
      (SELECT COALESCE(SUM(CASE WHEN payment_type IN ('pay', 'pre_pay') AND audited = 1 THEN amount ELSE 0 END), 0) FROM fin_payment WHERE is_deleted = 0 AND ${finDateCondition}) as total_expense
  `, [...params, ...params, ...params, ...params, ...params, ...finParams, ...finParams])

  return result
}

export async function getSalesTrend(filters: any = {}): Promise<any[]> {
  const { startDate, endDate, deptId, productId, employeeId } = filters

  let sql = `
    SELECT
      DATE(o.order_date) as date,
      COUNT(*) as order_count,
      COALESCE(SUM(o.total_amount), 0) as total_amount
    FROM sal_sales_order o
    WHERE o.is_deleted = 0 AND o.status >= 2
  `
  const params: any[] = []

  if (startDate && endDate) {
    sql += ' AND o.order_date BETWEEN ? AND ?'
    params.push(startDate, endDate)
  }

  if (employeeId) {
    sql += ' AND o.salesman_id = ?'
    params.push(employeeId)
  }

  sql += ' GROUP BY DATE(o.order_date) ORDER BY date DESC LIMIT 30'

  return query(sql, params)
}

export async function getTopSellingProducts(filters: any = {}): Promise<any[]> {
  const { startDate, endDate, deptId, productId, employeeId } = filters

  let sql = `
    SELECT
      i.product_id,
      i.product_name,
      COALESCE(SUM(i.quantity), 0) as total_quantity,
      COALESCE(SUM(i.amount), 0) as total_amount
    FROM sal_sales_order_item i
    INNER JOIN sal_sales_order o ON i.order_id = o.id
    WHERE o.is_deleted = 0 AND o.status >= 2
  `
  const params: any[] = []

  if (startDate && endDate) {
    sql += ' AND o.order_date BETWEEN ? AND ?'
    params.push(startDate, endDate)
  }

  if (productId) {
    sql += ' AND i.product_id = ?'
    params.push(productId)
  }

  if (employeeId) {
    sql += ' AND o.salesman_id = ?'
    params.push(employeeId)
  }

  sql += ' GROUP BY i.product_id, i.product_name ORDER BY total_amount DESC LIMIT 10'

  return query(sql, params)
}

export async function getInventoryByCategory(filters: any = {}): Promise<any[]> {
  return query(`
    SELECT
      c.id as category_id,
      c.category_name,
      COALESCE(SUM(s.quantity), 0) as total_quantity,
      COALESCE(SUM(s.total_cost), 0) as total_cost
    FROM inv_material_category c
    LEFT JOIN inv_material m ON c.id = m.category_id
    LEFT JOIN inv_stock s ON m.id = s.material_id
    WHERE c.is_deleted = 0 AND m.is_deleted = 0 AND (s.is_deleted = 0 OR s.is_deleted IS NULL)
    GROUP BY c.id, c.category_name
    ORDER BY total_cost DESC
  `)
}

export async function getLowStockItems(): Promise<any[]> {
  return query(`
    SELECT
      m.id,
      m.material_code,
      m.material_name,
      m.specification,
      m.unit,
      COALESCE(s.quantity, 0) as stock_quantity,
      m.min_stock,
      m.safe_stock
    FROM inv_material m
    LEFT JOIN inv_stock s ON m.id = s.material_id
    WHERE m.is_deleted = 0 AND (s.is_deleted = 0 OR s.is_deleted IS NULL)
    AND COALESCE(s.quantity, 0) < m.min_stock
    ORDER BY COALESCE(s.quantity, 0) ASC
    LIMIT 20
  `)
}

export async function getPurchaseReport(filters: any = {}): Promise<any[]> {
  const { startDate, endDate, deptId, productId, employeeId } = filters

  let sql = `
    SELECT
      o.id,
      o.order_no,
      o.title,
      s.supplier_name,
      o.order_date,
      o.total_amount,
      o.status,
      CASE o.status
        WHEN 1 THEN '待审核'
        WHEN 2 THEN '已下单'
        WHEN 3 THEN '部分入库'
        WHEN 4 THEN '已入库'
        WHEN 5 THEN '已完成'
        WHEN 6 THEN '已取消'
        ELSE '未知'
      END as status_name
    FROM pur_purchase_order o
    LEFT JOIN pur_supplier s ON o.supplier_id = s.id
    WHERE o.is_deleted = 0
  `
  const params: any[] = []

  if (startDate && endDate) {
    sql += ' AND o.order_date BETWEEN ? AND ?'
    params.push(startDate, endDate)
  }

  sql += ' ORDER BY o.created_at DESC LIMIT 100'

  return query(sql, params)
}

export async function getSalesReport(filters: any = {}): Promise<any[]> {
  const { startDate, endDate, deptId, productId, employeeId } = filters

  let sql = `
    SELECT
      o.id,
      o.order_no,
      o.title,
      c.customer_name,
      e.emp_name as salesman_name,
      o.order_date,
      o.total_amount,
      o.status,
      CASE o.status
        WHEN 1 THEN '待审核'
        WHEN 2 THEN '已审核'
        WHEN 3 THEN '部分发货'
        WHEN 4 THEN '已发货'
        WHEN 5 THEN '已完成'
        WHEN 6 THEN '已取消'
        ELSE '未知'
      END as status_name
    FROM sal_sales_order o
    LEFT JOIN sal_customer c ON o.customer_id = c.id
    LEFT JOIN sys_employee e ON o.salesman_id = e.id
    WHERE o.is_deleted = 0
  `
  const params: any[] = []

  if (startDate && endDate) {
    sql += ' AND o.order_date BETWEEN ? AND ?'
    params.push(startDate, endDate)
  }

  if (employeeId) {
    sql += ' AND o.salesman_id = ?'
    params.push(employeeId)
  }

  sql += ' ORDER BY o.created_at DESC LIMIT 100'

  return query(sql, params)
}

export async function getInventoryReport(filters: any = {}): Promise<any[]> {
  return query(`
    SELECT
      s.id,
      m.material_code,
      m.material_name,
      m.specification,
      m.unit,
      w.warehouse_name,
      l.location_name,
      s.quantity,
      s.available_quantity,
      s.unit_cost,
      s.total_cost,
      s.last_in_date,
      s.last_out_date
    FROM inv_stock s
    LEFT JOIN inv_material m ON s.material_id = m.id
    LEFT JOIN inv_warehouse w ON s.warehouse_id = w.id
    LEFT JOIN inv_location l ON s.location_id = l.id
    WHERE s.is_deleted = 0
    ORDER BY s.total_cost DESC
    LIMIT 100
  `)
}

export async function getProductionReport(filters: any = {}): Promise<any[]> {
  const { startDate, endDate, deptId, productId, employeeId } = filters

  let sql = `
    SELECT
      w.id,
      w.work_order_no,
      w.product_name,
      w.specification,
      w.plan_quantity,
      w.actual_quantity,
      w.good_quantity,
      w.bad_quantity,
      wc.workcenter_name,
      w.start_date,
      w.end_date,
      w.status,
      CASE w.status
        WHEN 1 THEN '待开始'
        WHEN 2 THEN '进行中'
        WHEN 3 THEN '已完成'
        WHEN 4 THEN '已暂停'
        WHEN 5 THEN '已取消'
        ELSE '未知'
      END as status_name
    FROM mrp_work_order w
    LEFT JOIN mrp_workcenter wc ON w.workcenter_id = wc.id
    WHERE w.is_deleted = 0
  `
  const params: any[] = []

  if (startDate && endDate) {
    sql += ' AND w.start_date BETWEEN ? AND ?'
    params.push(startDate, endDate)
  }

  sql += ' ORDER BY w.created_at DESC LIMIT 100'

  return query(sql, params)
}

export async function getFinanceReport(filters: any = {}): Promise<any[]> {
  const { startDate, endDate, deptId, productId, employeeId } = filters

  let sql = `
    SELECT
      p.id,
      p.payment_no,
      CASE p.payment_type
        WHEN 'receive' THEN '收款'
        WHEN 'pay' THEN '付款'
        WHEN 'pre_receive' THEN '预收'
        WHEN 'pre_pay' THEN '预付'
        ELSE '其他'
      END as type_name,
      p.partner_name,
      p.related_no,
      p.amount,
      p.payment_method,
      p.payment_date,
      p.audited,
      CASE p.audited
        WHEN 1 THEN '已审核'
        ELSE '待审核'
      END as audited_name
    FROM fin_payment p
    WHERE p.is_deleted = 0
  `
  const params: any[] = []

  if (startDate && endDate) {
    sql += ' AND p.payment_date BETWEEN ? AND ?'
    params.push(startDate, endDate)
  }

  sql += ' ORDER BY p.created_at DESC LIMIT 100'

  return query(sql, params)
}

export async function getTodoAlerts(filters: any = {}): Promise<TodoAlertRow[]> {
  const { alertType, status, alertLevel } = filters

  let sql = 'SELECT * FROM rpt_todo_alert WHERE is_deleted = 0'
  const params: any[] = []

  if (alertType) {
    sql += ' AND alert_type = ?'
    params.push(alertType)
  }

  if (status) {
    sql += ' AND status = ?'
    params.push(status)
  }

  if (alertLevel) {
    sql += ' AND alert_level = ?'
    params.push(alertLevel)
  }

  sql += ' ORDER BY alert_level DESC, created_at DESC LIMIT 50'

  return query<TodoAlertRow>(sql, params)
}

export async function generateTodoAlerts(): Promise<void> {
  await update('DELETE FROM rpt_todo_alert WHERE status = 1')

  const pendingPurchaseOrders = await query(`
    SELECT id, order_no, created_at FROM pur_purchase_order
    WHERE is_deleted = 0 AND status = 1
    AND created_at < DATE_SUB(NOW(), INTERVAL 1 DAY)
  `)

  for (const order of pendingPurchaseOrders) {
    await insert(`
      INSERT INTO rpt_todo_alert (alert_type, alert_title, alert_content, alert_level, related_type, related_id, related_no)
      VALUES ('purchase', '采购订单待审核', CONCAT('采购订单 ', order.order_no, ' 已创建超过1天未审核'), 2, 'purchase_order', ?, ?)
    `, [order.id, order.order_no])
  }

  const pendingSalesOrders = await query(`
    SELECT id, order_no, created_at FROM sal_sales_order
    WHERE is_deleted = 0 AND status = 1
    AND created_at < DATE_SUB(NOW(), INTERVAL 1 DAY)
  `)

  for (const order of pendingSalesOrders) {
    await insert(`
      INSERT INTO rpt_todo_alert (alert_type, alert_title, alert_content, alert_level, related_type, related_id, related_no)
      VALUES ('sales', '销售订单待审核', CONCAT('销售订单 ', order.order_no, ' 已创建超过1天未审核'), 2, 'sales_order', ?, ?)
    `, [order.id, order.order_no])
  }

  const lowStockItems = await getLowStockItems()
  for (const item of lowStockItems) {
    await insert(`
      INSERT INTO rpt_todo_alert (alert_type, alert_title, alert_content, alert_level, related_type, related_id)
      VALUES ('inventory', '库存预警', CONCAT('物料 ', item.material_name, ' 库存不足，当前库存: ', item.stock_quantity, item.unit, ', 最低库存: ', item.min_stock, item.unit), 3, 'material', ?)
    `, [item.id])
  }

  const overdueReceivables = await query(`
    SELECT id, receivable_no, due_date, remaining_amount FROM fin_receivable
    WHERE is_deleted = 0 AND status = 1 AND remaining_amount > 0
    AND due_date < CURDATE()
  `)

  for (const receivable of overdueReceivables) {
    await insert(`
      INSERT INTO rpt_todo_alert (alert_type, alert_title, alert_content, alert_level, related_type, related_id, related_no)
      VALUES ('finance', '应收账款逾期', CONCAT('应收账款 ', receivable.receivable_no, ' 已逾期，应收金额: ', receivable.remaining_amount), 3, 'receivable', ?, ?)
    `, [receivable.id, receivable.receivable_no])
  }

  const pendingWorkOrders = await query(`
    SELECT id, work_order_no, start_date FROM mrp_work_order
    WHERE is_deleted = 0 AND status = 1
    AND start_date < CURDATE()
  `)

  for (const workOrder of pendingWorkOrders) {
    await insert(`
      INSERT INTO rpt_todo_alert (alert_type, alert_title, alert_content, alert_level, related_type, related_id, related_no)
      VALUES ('production', '生产工单逾期开工', CONCAT('生产工单 ', workOrder.work_order_no, ' 已超过计划开工日期'), 2, 'work_order', ?, ?)
    `, [workOrder.id, workOrder.work_order_no])
  }
}

export async function updateAlertStatus(id: number, status: number, handledBy?: number, handledRemark?: string): Promise<number> {
  const sql = `
    UPDATE rpt_todo_alert
    SET status = ?, handled_by = ?, handled_at = ?, handled_remark = ?
    WHERE id = ?
  `
  return update(sql, [status, handledBy || null, getCurrentISOString(), handledRemark || null, id])
}

export async function getReportTemplates(templateType?: string, createdBy?: number): Promise<ReportTemplateRow[]> {
  let sql = 'SELECT * FROM rpt_report_template WHERE is_deleted = 0'
  const params: any[] = []

  if (templateType) {
    sql += ' AND template_type = ?'
    params.push(templateType)
  }

  if (createdBy) {
    sql += ' AND created_by = ?'
    params.push(createdBy)
  }

  sql += ' ORDER BY is_default DESC, created_at DESC'

  return query<ReportTemplateRow>(sql, params)
}

export async function createReportTemplate(data: Partial<ReportTemplateRow>): Promise<number> {
  return insert(`
    INSERT INTO rpt_report_template (template_name, template_type, report_type, layout_config, chart_config, is_default, created_by)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `, [
    data.template_name,
    data.template_type,
    data.report_type,
    typeof data.layout_config === 'object' ? JSON.stringify(data.layout_config) : data.layout_config,
    typeof data.chart_config === 'object' ? JSON.stringify(data.chart_config) : data.chart_config,
    data.is_default || 0,
    data.created_by
  ])
}

export async function updateReportTemplate(id: number, data: Partial<ReportTemplateRow>): Promise<number> {
  const fields: string[] = []
  const values: any[] = []

  if (data.template_name !== undefined) {
    fields.push('template_name = ?')
    values.push(data.template_name)
  }
  if (data.layout_config !== undefined) {
    fields.push('layout_config = ?')
    values.push(typeof data.layout_config === 'object' ? JSON.stringify(data.layout_config) : data.layout_config)
  }
  if (data.chart_config !== undefined) {
    fields.push('chart_config = ?')
    values.push(typeof data.chart_config === 'object' ? JSON.stringify(data.chart_config) : data.chart_config)
  }
  if (data.is_default !== undefined) {
    fields.push('is_default = ?')
    values.push(data.is_default)
  }

  if (fields.length === 0) return 0

  const sql = `UPDATE rpt_report_template SET ${fields.join(', ')} WHERE id = ?`
  values.push(id)

  return update(sql, values)
}

export async function deleteReportTemplate(id: number): Promise<number> {
  return update('UPDATE rpt_report_template SET is_deleted = 1 WHERE id = ?', [id])
}

export async function getQueryConditions(reportType: string, createdBy?: number): Promise<QueryConditionRow[]> {
  let sql = 'SELECT * FROM rpt_query_condition WHERE is_deleted = 0 AND report_type = ?'
  const params: any[] = [reportType]

  if (createdBy) {
    sql += ' AND created_by = ?'
    params.push(createdBy)
  }

  sql += ' ORDER BY created_at DESC'

  return query<QueryConditionRow>(sql, params)
}

export async function createQueryCondition(data: Partial<QueryConditionRow>): Promise<number> {
  return insert(`
    INSERT INTO rpt_query_condition (condition_name, report_type, condition_data, created_by)
    VALUES (?, ?, ?, ?)
  `, [
    data.condition_name,
    data.report_type,
    typeof data.condition_data === 'object' ? JSON.stringify(data.condition_data) : data.condition_data,
    data.created_by
  ])
}

export async function deleteQueryCondition(id: number): Promise<number> {
  return update('UPDATE rpt_query_condition SET is_deleted = 1 WHERE id = ?', [id])
}

export async function getSalesByEmployee(filters: any = {}): Promise<any[]> {
  const { startDate, endDate, deptId } = filters

  let sql = `
    SELECT
      e.id as employee_id,
      e.emp_name,
      e.emp_no,
      d.dept_name,
      COUNT(o.id) as order_count,
      COALESCE(SUM(o.total_amount), 0) as total_sales
    FROM sys_employee e
    LEFT JOIN sys_dept d ON e.dept_id = d.id
    LEFT JOIN sal_sales_order o ON e.id = o.salesman_id AND o.is_deleted = 0 AND o.status >= 2
    WHERE e.is_deleted = 0 AND e.status = 1
  `
  const params: any[] = []

  if (startDate && endDate) {
    sql += ' AND o.order_date BETWEEN ? AND ?'
    params.push(startDate, endDate)
  }

  if (deptId) {
    sql += ' AND e.dept_id = ?'
    params.push(deptId)
  }

  sql += ' GROUP BY e.id, e.emp_name, e.emp_no, d.dept_name ORDER BY total_sales DESC LIMIT 10'

  return query(sql, params)
}

export async function getProductionEfficiency(filters: any = {}): Promise<any[]> {
  const { startDate, endDate } = filters

  let sql = `
    SELECT
      wc.id as workcenter_id,
      wc.workcenter_name,
      COUNT(w.id) as work_order_count,
      COALESCE(SUM(w.plan_quantity), 0) as plan_quantity,
      COALESCE(SUM(w.good_quantity), 0) as good_quantity,
      COALESCE(SUM(w.bad_quantity), 0) as bad_quantity,
      CASE
        WHEN COALESCE(SUM(w.plan_quantity), 0) > 0
        THEN ROUND(COALESCE(SUM(w.good_quantity), 0) / COALESCE(SUM(w.plan_quantity), 0) * 100, 2)
        ELSE 0
      END as efficiency_rate
    FROM mrp_workcenter wc
    LEFT JOIN mrp_work_order w ON wc.id = w.workcenter_id AND w.is_deleted = 0
    WHERE wc.is_deleted = 0
  `
  const params: any[] = []

  if (startDate && endDate) {
    sql += ' AND w.start_date BETWEEN ? AND ?'
    params.push(startDate, endDate)
  }

  sql += ' GROUP BY wc.id, wc.workcenter_name ORDER BY efficiency_rate DESC'

  return query(sql, params)
}

export async function getMonthlyComparison(filters: any = {}): Promise<any[]> {
  const { year } = filters
  const targetYear = year || new Date().getFullYear()

  return query(`
    SELECT
      m.month,
      COALESCE(s.sales_amount, 0) as sales_amount,
      COALESCE(p.purchase_amount, 0) as purchase_amount,
      COALESCE(s.sales_amount, 0) - COALESCE(p.purchase_amount, 0) as profit
    FROM (
      SELECT 1 as month UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5 UNION SELECT 6
      UNION SELECT 7 UNION SELECT 8 UNION SELECT 9 UNION SELECT 10 UNION SELECT 11 UNION SELECT 12
    ) m
    LEFT JOIN (
      SELECT MONTH(order_date) as month, COALESCE(SUM(total_amount), 0) as sales_amount
      FROM sal_sales_order
      WHERE is_deleted = 0 AND status >= 2 AND YEAR(order_date) = ?
      GROUP BY MONTH(order_date)
    ) s ON m.month = s.month
    LEFT JOIN (
      SELECT MONTH(order_date) as month, COALESCE(SUM(total_amount), 0) as purchase_amount
      FROM pur_purchase_order
      WHERE is_deleted = 0 AND status >= 2 AND YEAR(order_date) = ?
      GROUP BY MONTH(order_date)
    ) p ON m.month = p.month
    ORDER BY m.month
  `, [targetYear, targetYear])
}
