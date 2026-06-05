import { query, queryOne, insert, update } from '../db.js'

export interface ProductionPlanRow {
  id: number
  plan_no: string
  plan_name: string
  plan_type: string
  start_date: string
  end_date: string
  total_quantity: number
  status: number
  remark: string
  is_deleted: number
  created_at: string
  updated_at: string
}

export interface ProductionPlanItemRow {
  id: number
  plan_id: number
  product_id: number
  product_name: string
  specification: string
  unit: string
  plan_quantity: number
  start_date: string
  end_date: string
  priority: number
  remark: string
}

export async function findAllProductionPlans(): Promise<ProductionPlanRow[]> {
  return query<ProductionPlanRow>('SELECT * FROM mrp_production_plan WHERE is_deleted = 0 ORDER BY created_at DESC')
}

export async function findProductionPlanById(id: number): Promise<ProductionPlanRow | null> {
  return queryOne<ProductionPlanRow>('SELECT * FROM mrp_production_plan WHERE id = ? AND is_deleted = 0', [id])
}

export async function findProductionPlanByNo(planNo: string): Promise<ProductionPlanRow | null> {
  return queryOne<ProductionPlanRow>('SELECT * FROM mrp_production_plan WHERE plan_no = ? AND is_deleted = 0', [planNo])
}

export async function findProductionPlanItems(planId: number): Promise<ProductionPlanItemRow[]> {
  return query<ProductionPlanItemRow>('SELECT * FROM mrp_production_plan_item WHERE plan_id = ? ORDER BY priority ASC, id ASC', [planId])
}

export async function findProductionPlanWithItemsById(id: number): Promise<(ProductionPlanRow & { items: ProductionPlanItemRow[] }) | null> {
  const plan = await findProductionPlanById(id)
  if (!plan) return null
  const items = await findProductionPlanItems(id)
  return { ...plan, items }
}

export async function createProductionPlan(data: Partial<ProductionPlanRow>, items: ProductionPlanItemRow[]): Promise<number> {
  const planId = await insert(
    'INSERT INTO mrp_production_plan (plan_no, plan_name, plan_type, start_date, end_date, total_quantity, status, remark) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [data.plan_no, data.plan_name, data.plan_type, data.start_date, data.end_date, data.total_quantity || 0, data.status || 1, data.remark]
  )
  for (const item of items) {
    await insert(
      'INSERT INTO mrp_production_plan_item (plan_id, product_id, product_name, specification, unit, plan_quantity, start_date, end_date, priority, remark) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [planId, item.product_id, item.product_name, item.specification, item.unit, item.plan_quantity, item.start_date, item.end_date, item.priority || 5, item.remark]
    )
  }
  return planId
}

export async function updateProductionPlan(id: number, data: Partial<ProductionPlanRow>, items: ProductionPlanItemRow[]): Promise<number> {
  const fields = Object.keys(data).filter(f => f !== 'id').map(f => `${f} = ?`).join(', ')
  const values = [...Object.values(data).filter((_, i) => Object.keys(data)[i] !== 'id'), id]
  const result = await update(`UPDATE mrp_production_plan SET ${fields} WHERE id = ?`, values)
  
  await update('DELETE FROM mrp_production_plan_item WHERE plan_id = ?', [id])
  for (const item of items) {
    await insert(
      'INSERT INTO mrp_production_plan_item (plan_id, product_id, product_name, specification, unit, plan_quantity, start_date, end_date, priority, remark) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [id, item.product_id, item.product_name, item.specification, item.unit, item.plan_quantity, item.start_date, item.end_date, item.priority || 5, item.remark]
    )
  }
  return result
}

export async function updateProductionPlanStatus(id: number, status: number): Promise<number> {
  return update('UPDATE mrp_production_plan SET status = ? WHERE id = ?', [status, id])
}

export async function softDeleteProductionPlan(id: number): Promise<number> {
  return update('UPDATE mrp_production_plan SET is_deleted = 1 WHERE id = ?', [id])
}
