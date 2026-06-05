import { query, queryOne, insert } from '../db.js'

export interface LedgerRow {
  id: number
  ledger_no: string
  material_id: number
  warehouse_id: number
  location_id: number
  batch_no: string
  business_type: string
  business_no: string
  before_quantity: number
  in_quantity: number
  out_quantity: number
  after_quantity: number
  unit_price: number
  amount: number
  operator_id: number
  operate_time: string
  remark: string
}

export async function findAllLedgers(): Promise<LedgerRow[]> {
  return query<LedgerRow>(`
    SELECT l.*, m.material_code, m.material_name, m.specification, m.unit, w.warehouse_name, loc.location_name
    FROM inv_stock_ledger l 
    LEFT JOIN inv_material m ON l.material_id = m.id 
    LEFT JOIN inv_warehouse w ON l.warehouse_id = w.id 
    LEFT JOIN inv_location loc ON l.location_id = loc.id 
    ORDER BY l.operate_time DESC
  `)
}

export async function findLedgerById(id: number): Promise<LedgerRow | null> {
  return queryOne<LedgerRow>(`
    SELECT l.*, m.material_code, m.material_name, m.specification, m.unit, w.warehouse_name, loc.location_name
    FROM inv_stock_ledger l 
    LEFT JOIN inv_material m ON l.material_id = m.id 
    LEFT JOIN inv_warehouse w ON l.warehouse_id = w.id 
    LEFT JOIN inv_location loc ON l.location_id = loc.id 
    WHERE l.id = ?
  `, [id])
}

export async function findLedgerByNo(ledgerNo: string): Promise<LedgerRow | null> {
  return queryOne<LedgerRow>('SELECT * FROM inv_stock_ledger WHERE ledger_no = ?', [ledgerNo])
}

export async function findLedgersByMaterial(materialId: number): Promise<LedgerRow[]> {
  return query<LedgerRow>(`
    SELECT l.*, m.material_code, m.material_name, m.specification, m.unit, w.warehouse_name, loc.location_name
    FROM inv_stock_ledger l 
    LEFT JOIN inv_material m ON l.material_id = m.id 
    LEFT JOIN inv_warehouse w ON l.warehouse_id = w.id 
    LEFT JOIN inv_location loc ON l.location_id = loc.id 
    WHERE l.material_id = ? 
    ORDER BY l.operate_time DESC
  `, [materialId])
}

export async function findLedgersByWarehouse(warehouseId: number): Promise<LedgerRow[]> {
  return query<LedgerRow>(`
    SELECT l.*, m.material_code, m.material_name, m.specification, m.unit, w.warehouse_name, loc.location_name
    FROM inv_stock_ledger l 
    LEFT JOIN inv_material m ON l.material_id = m.id 
    LEFT JOIN inv_warehouse w ON l.warehouse_id = w.id 
    LEFT JOIN inv_location loc ON l.location_id = loc.id 
    WHERE l.warehouse_id = ? 
    ORDER BY l.operate_time DESC
  `, [warehouseId])
}

export async function findLedgersByBusiness(businessType: string, businessNo: string): Promise<LedgerRow[]> {
  return query<LedgerRow>(`
    SELECT l.*, m.material_code, m.material_name, m.specification, m.unit, w.warehouse_name, loc.location_name
    FROM inv_stock_ledger l 
    LEFT JOIN inv_material m ON l.material_id = m.id 
    LEFT JOIN inv_warehouse w ON l.warehouse_id = w.id 
    LEFT JOIN inv_location loc ON l.location_id = loc.id 
    WHERE l.business_type = ? AND l.business_no = ? 
    ORDER BY l.operate_time DESC
  `, [businessType, businessNo])
}

export async function createLedger(data: Partial<LedgerRow>): Promise<number> {
  return insert(
    'INSERT INTO inv_stock_ledger (ledger_no, material_id, warehouse_id, location_id, batch_no, business_type, business_no, before_quantity, in_quantity, out_quantity, after_quantity, unit_price, amount, operator_id, remark) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [data.ledger_no, data.material_id, data.warehouse_id, data.location_id, data.batch_no, data.business_type, data.business_no, data.before_quantity || 0, data.in_quantity || 0, data.out_quantity || 0, data.after_quantity || 0, data.unit_price, data.amount, data.operator_id, data.remark]
  )
}
