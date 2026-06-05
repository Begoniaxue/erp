import { query, queryOne, insert, update } from '../db.js'

export interface WorkOrderRow {
  id: number
  work_order_no: string
  plan_id: number
  product_id: number
  product_name: string
  specification: string
  unit: string
  plan_quantity: number
  actual_quantity: number
  good_quantity: number
  bad_quantity: number
  bom_id: number
  start_date: string
  end_date: string
  actual_start_date: string
  actual_end_date: string
  workcenter_id: number
  priority: number
  status: number
  operator_id: number
  remark: string
  is_deleted: number
  created_at: string
  updated_at: string
}

export interface WorkOrderItemRow {
  id: number
  work_order_id: number
  material_id: number
  material_name: string
  specification: string
  unit: string
  required_quantity: number
  actual_quantity: number
  returned_quantity: number
  unit_price: number
  amount: number
  batch_no: string
  remark: string
}

export interface WorkOrderProcessRow {
  id: number
  work_order_id: number
  process_id: number
  process_name: string
  workcenter_id: number
  standard_hour: number
  plan_quantity: number
  input_quantity: number
  good_quantity: number
  bad_quantity: number
  actual_hour: number
  start_time: string
  end_time: string
  operator_id: number
  status: number
  sort: number
  remark: string
}

export async function findAllWorkOrders(): Promise<WorkOrderRow[]> {
  return query<WorkOrderRow>(`
    SELECT w.*, p.plan_name, wc.workcenter_name 
    FROM mrp_work_order w 
    LEFT JOIN mrp_production_plan p ON w.plan_id = p.id 
    LEFT JOIN mrp_workcenter wc ON w.workcenter_id = wc.id 
    WHERE w.is_deleted = 0 
    ORDER BY w.created_at DESC
  `)
}

export async function findWorkOrderById(id: number): Promise<WorkOrderRow | null> {
  return queryOne<WorkOrderRow>('SELECT * FROM mrp_work_order WHERE id = ? AND is_deleted = 0', [id])
}

export async function findWorkOrderByNo(workOrderNo: string): Promise<WorkOrderRow | null> {
  return queryOne<WorkOrderRow>('SELECT * FROM mrp_work_order WHERE work_order_no = ? AND is_deleted = 0', [workOrderNo])
}

export async function findWorkOrdersByPlanId(planId: number): Promise<WorkOrderRow[]> {
  return query<WorkOrderRow>('SELECT * FROM mrp_work_order WHERE plan_id = ? AND is_deleted = 0 ORDER BY created_at DESC', [planId])
}

export async function findWorkOrderItems(workOrderId: number): Promise<WorkOrderItemRow[]> {
  return query<WorkOrderItemRow>('SELECT * FROM mrp_work_order_item WHERE work_order_id = ? ORDER BY id ASC', [workOrderId])
}

export async function findWorkOrderProcesses(workOrderId: number): Promise<WorkOrderProcessRow[]> {
  return query<WorkOrderProcessRow>(`
    SELECT wp.*, wc.workcenter_name 
    FROM mrp_work_order_process wp 
    LEFT JOIN mrp_workcenter wc ON wp.workcenter_id = wc.id 
    WHERE wp.work_order_id = ? 
    ORDER BY wp.sort ASC, wp.id ASC
  `, [workOrderId])
}

export async function findWorkOrderWithDetailsById(id: number): Promise<(WorkOrderRow & { items: WorkOrderItemRow[], processes: WorkOrderProcessRow[] }) | null> {
  const workOrder = await findWorkOrderById(id)
  if (!workOrder) return null
  const items = await findWorkOrderItems(id)
  const processes = await findWorkOrderProcesses(id)
  return { ...workOrder, items, processes }
}

export async function createWorkOrder(
  data: Partial<WorkOrderRow>,
  items: WorkOrderItemRow[],
  processes: WorkOrderProcessRow[]
): Promise<number> {
  const workOrderId = await insert(
    'INSERT INTO mrp_work_order (work_order_no, plan_id, product_id, product_name, specification, unit, plan_quantity, actual_quantity, good_quantity, bad_quantity, bom_id, start_date, end_date, workcenter_id, priority, status, operator_id, remark) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [data.work_order_no, data.plan_id, data.product_id, data.product_name, data.specification, data.unit, data.plan_quantity, data.actual_quantity || 0, data.good_quantity || 0, data.bad_quantity || 0, data.bom_id, data.start_date, data.end_date, data.workcenter_id, data.priority || 5, data.status || 1, data.operator_id, data.remark]
  )
  for (const item of items) {
    await insert(
      'INSERT INTO mrp_work_order_item (work_order_id, material_id, material_name, specification, unit, required_quantity, actual_quantity, returned_quantity, unit_price, amount, batch_no, remark) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [workOrderId, item.material_id, item.material_name, item.specification, item.unit, item.required_quantity, item.actual_quantity || 0, item.returned_quantity || 0, item.unit_price, item.amount, item.batch_no, item.remark]
    )
  }
  for (const process of processes) {
    await insert(
      'INSERT INTO mrp_work_order_process (work_order_id, process_id, process_name, workcenter_id, standard_hour, plan_quantity, input_quantity, good_quantity, bad_quantity, actual_hour, start_time, end_time, operator_id, status, sort, remark) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [workOrderId, process.process_id, process.process_name, process.workcenter_id, process.standard_hour, process.plan_quantity, process.input_quantity || 0, process.good_quantity || 0, process.bad_quantity || 0, process.actual_hour || 0, process.start_time, process.end_time, process.operator_id, process.status || 1, process.sort || 0, process.remark]
    )
  }
  return workOrderId
}

export async function updateWorkOrder(
  id: number,
  data: Partial<WorkOrderRow>,
  items: WorkOrderItemRow[],
  processes: WorkOrderProcessRow[]
): Promise<number> {
  const fields = Object.keys(data).filter(f => f !== 'id').map(f => `${f} = ?`).join(', ')
  const values = [...Object.values(data).filter((_, i) => Object.keys(data)[i] !== 'id'), id]
  const result = await update(`UPDATE mrp_work_order SET ${fields} WHERE id = ?`, values)
  
  await update('DELETE FROM mrp_work_order_item WHERE work_order_id = ?', [id])
  for (const item of items) {
    await insert(
      'INSERT INTO mrp_work_order_item (work_order_id, material_id, material_name, specification, unit, required_quantity, actual_quantity, returned_quantity, unit_price, amount, batch_no, remark) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [id, item.material_id, item.material_name, item.specification, item.unit, item.required_quantity, item.actual_quantity || 0, item.returned_quantity || 0, item.unit_price, item.amount, item.batch_no, item.remark]
    )
  }
  
  await update('DELETE FROM mrp_work_order_process WHERE work_order_id = ?', [id])
  for (const process of processes) {
    await insert(
      'INSERT INTO mrp_work_order_process (work_order_id, process_id, process_name, workcenter_id, standard_hour, plan_quantity, input_quantity, good_quantity, bad_quantity, actual_hour, start_time, end_time, operator_id, status, sort, remark) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [id, process.process_id, process.process_name, process.workcenter_id, process.standard_hour, process.plan_quantity, process.input_quantity || 0, process.good_quantity || 0, process.bad_quantity || 0, process.actual_hour || 0, process.start_time, process.end_time, process.operator_id, process.status || 1, process.sort || 0, process.remark]
    )
  }
  return result
}

export async function updateWorkOrderStatus(id: number, status: number): Promise<number> {
  return update('UPDATE mrp_work_order SET status = ? WHERE id = ?', [status, id])
}

export async function updateWorkOrderProcessStatus(processId: number, status: number): Promise<number> {
  return update('UPDATE mrp_work_order_process SET status = ? WHERE id = ?', [status, processId])
}

export async function softDeleteWorkOrder(id: number): Promise<number> {
  return update('UPDATE mrp_work_order SET is_deleted = 1 WHERE id = ?', [id])
}

export async function updateProcess(processId: number, data: Partial<WorkOrderProcessRow>): Promise<number> {
  const fields = Object.keys(data).filter(f => f !== 'id').map(f => `${f} = ?`).join(', ')
  const values = [...Object.values(data).filter((_, i) => Object.keys(data)[i] !== 'id'), processId]
  return update(`UPDATE mrp_work_order_process SET ${fields} WHERE id = ?`, values)
}

export async function updateWorkOrderSummary(workOrderId: number, data: Partial<WorkOrderRow>): Promise<number> {
  const fields = Object.keys(data).filter(f => f !== 'id').map(f => `${f} = ?`).join(', ')
  const values = [...Object.values(data).filter((_, i) => Object.keys(data)[i] !== 'id'), workOrderId]
  return update(`UPDATE mrp_work_order SET ${fields} WHERE id = ?`, values)
}

export async function updateWorkOrderItemActualQuantity(itemId: number, actualQuantity: number): Promise<number> {
  return update('UPDATE mrp_work_order_item SET actual_quantity = actual_quantity + ? WHERE id = ?', [actualQuantity, itemId])
}

export async function updateWorkOrderItemReturnedQuantity(itemId: number, returnedQuantity: number): Promise<number> {
  return update('UPDATE mrp_work_order_item SET returned_quantity = returned_quantity + ? WHERE id = ?', [returnedQuantity, itemId])
}
