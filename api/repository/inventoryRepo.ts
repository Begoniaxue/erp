import { query, queryOne, insert, update } from '../db.js'

export interface WarehouseRow {
  id: number
  warehouse_code: string
  warehouse_name: string
  warehouse_type: string
  manager: string
  contact_phone: string
  address: string
  sort: number
  status: number
  is_deleted: number
  created_at: string
  updated_at: string
}

export interface LocationRow {
  id: number
  location_code: string
  location_name: string
  warehouse_id: number
  area: string
  row_no: string
  column_no: string
  layer_no: string
  sort: number
  status: number
  is_deleted: number
  created_at: string
  updated_at: string
}

export interface MaterialCategoryRow {
  id: number
  category_code: string
  category_name: string
  parent_id: number
  sort: number
  status: number
  is_deleted: number
  created_at: string
  updated_at: string
}

export interface MaterialRow {
  id: number
  material_code: string
  material_name: string
  category_id: number
  specification: string
  unit: string
  material_type: string
  cost_price: number
  sale_price: number
  min_stock: number
  max_stock: number
  safe_stock: number
  default_warehouse_id: number
  default_location_id: number
  bar_code: string
  remark: string
  status: number
  is_deleted: number
  created_at: string
  updated_at: string
}

export interface StockRow {
  id: number
  material_id: number
  warehouse_id: number
  location_id: number
  batch_no: string
  quantity: number
  available_quantity: number
  frozen_quantity: number
  unit_cost: number
  total_cost: number
  last_in_date: string
  last_out_date: string
  is_deleted: number
  created_at: string
  updated_at: string
}

export async function findAllWarehouses(): Promise<WarehouseRow[]> {
  return query<WarehouseRow>('SELECT * FROM inv_warehouse WHERE is_deleted = 0 ORDER BY sort ASC')
}

export async function findWarehouseById(id: number): Promise<WarehouseRow | null> {
  return queryOne<WarehouseRow>('SELECT * FROM inv_warehouse WHERE id = ? AND is_deleted = 0', [id])
}

export async function findWarehouseByCode(warehouseCode: string): Promise<WarehouseRow | null> {
  return queryOne<WarehouseRow>('SELECT * FROM inv_warehouse WHERE warehouse_code = ? AND is_deleted = 0', [warehouseCode])
}

export async function createWarehouse(data: Partial<WarehouseRow>): Promise<number> {
  const fields = Object.keys(data)
  const values = Object.values(data)
  const placeholders = fields.map(() => '?').join(', ')
  return insert(`INSERT INTO inv_warehouse (${fields.join(', ')}) VALUES (${placeholders})`, values)
}

export async function updateWarehouse(id: number, data: Partial<WarehouseRow>): Promise<number> {
  const fields = Object.keys(data).map(f => `${f} = ?`).join(', ')
  const values = [...Object.values(data), id]
  return update(`UPDATE inv_warehouse SET ${fields} WHERE id = ?`, values)
}

export async function softDeleteWarehouse(id: number): Promise<number> {
  return update('UPDATE inv_warehouse SET is_deleted = 1 WHERE id = ?', [id])
}

export async function findAllLocations(): Promise<LocationRow[]> {
  return query<LocationRow>(`
    SELECT l.*, w.warehouse_name 
    FROM inv_location l 
    LEFT JOIN inv_warehouse w ON l.warehouse_id = w.id 
    WHERE l.is_deleted = 0 
    ORDER BY l.sort ASC
  `)
}

export async function findLocationById(id: number): Promise<LocationRow | null> {
  return queryOne<LocationRow>('SELECT * FROM inv_location WHERE id = ? AND is_deleted = 0', [id])
}

export async function findLocationByCode(locationCode: string): Promise<LocationRow | null> {
  return queryOne<LocationRow>('SELECT * FROM inv_location WHERE location_code = ? AND is_deleted = 0', [locationCode])
}

export async function findLocationsByWarehouseId(warehouseId: number): Promise<LocationRow[]> {
  return query<LocationRow>('SELECT * FROM inv_location WHERE warehouse_id = ? AND is_deleted = 0 ORDER BY sort ASC', [warehouseId])
}

export async function createLocation(data: Partial<LocationRow>): Promise<number> {
  const fields = Object.keys(data)
  const values = Object.values(data)
  const placeholders = fields.map(() => '?').join(', ')
  return insert(`INSERT INTO inv_location (${fields.join(', ')}) VALUES (${placeholders})`, values)
}

export async function updateLocation(id: number, data: Partial<LocationRow>): Promise<number> {
  const fields = Object.keys(data).map(f => `${f} = ?`).join(', ')
  const values = [...Object.values(data), id]
  return update(`UPDATE inv_location SET ${fields} WHERE id = ?`, values)
}

export async function softDeleteLocation(id: number): Promise<number> {
  return update('UPDATE inv_location SET is_deleted = 1 WHERE id = ?', [id])
}

export async function findAllMaterialCategories(): Promise<MaterialCategoryRow[]> {
  return query<MaterialCategoryRow>('SELECT * FROM inv_material_category WHERE is_deleted = 0 ORDER BY sort ASC')
}

export async function findMaterialCategoryById(id: number): Promise<MaterialCategoryRow | null> {
  return queryOne<MaterialCategoryRow>('SELECT * FROM inv_material_category WHERE id = ? AND is_deleted = 0', [id])
}

export async function findMaterialCategoryByCode(categoryCode: string): Promise<MaterialCategoryRow | null> {
  return queryOne<MaterialCategoryRow>('SELECT * FROM inv_material_category WHERE category_code = ? AND is_deleted = 0', [categoryCode])
}

export async function createMaterialCategory(data: Partial<MaterialCategoryRow>): Promise<number> {
  const fields = Object.keys(data)
  const values = Object.values(data)
  const placeholders = fields.map(() => '?').join(', ')
  return insert(`INSERT INTO inv_material_category (${fields.join(', ')}) VALUES (${placeholders})`, values)
}

export async function updateMaterialCategory(id: number, data: Partial<MaterialCategoryRow>): Promise<number> {
  const fields = Object.keys(data).map(f => `${f} = ?`).join(', ')
  const values = [...Object.values(data), id]
  return update(`UPDATE inv_material_category SET ${fields} WHERE id = ?`, values)
}

export async function softDeleteMaterialCategory(id: number): Promise<number> {
  return update('UPDATE inv_material_category SET is_deleted = 1 WHERE id = ?', [id])
}

export async function findAllMaterials(): Promise<MaterialRow[]> {
  return query<MaterialRow>(`
    SELECT m.*, c.category_name, w.warehouse_name as default_warehouse_name, l.location_name as default_location_name
    FROM inv_material m 
    LEFT JOIN inv_material_category c ON m.category_id = c.id 
    LEFT JOIN inv_warehouse w ON m.default_warehouse_id = w.id 
    LEFT JOIN inv_location l ON m.default_location_id = l.id 
    WHERE m.is_deleted = 0 
    ORDER BY m.created_at DESC
  `)
}

export async function findMaterialById(id: number): Promise<MaterialRow | null> {
  return queryOne<MaterialRow>('SELECT * FROM inv_material WHERE id = ? AND is_deleted = 0', [id])
}

export async function findMaterialByCode(materialCode: string): Promise<MaterialRow | null> {
  return queryOne<MaterialRow>('SELECT * FROM inv_material WHERE material_code = ? AND is_deleted = 0', [materialCode])
}

export async function createMaterial(data: Partial<MaterialRow>): Promise<number> {
  const fields = Object.keys(data)
  const values = Object.values(data)
  const placeholders = fields.map(() => '?').join(', ')
  return insert(`INSERT INTO inv_material (${fields.join(', ')}) VALUES (${placeholders})`, values)
}

export async function updateMaterial(id: number, data: Partial<MaterialRow>): Promise<number> {
  const fields = Object.keys(data).map(f => `${f} = ?`).join(', ')
  const values = [...Object.values(data), id]
  return update(`UPDATE inv_material SET ${fields} WHERE id = ?`, values)
}

export async function softDeleteMaterial(id: number): Promise<number> {
  return update('UPDATE inv_material SET is_deleted = 1 WHERE id = ?', [id])
}

export async function findAllStock(): Promise<StockRow[]> {
  return query<StockRow>(`
    SELECT s.*, m.material_code, m.material_name, m.specification, m.unit, w.warehouse_name, l.location_name
    FROM inv_stock s 
    LEFT JOIN inv_material m ON s.material_id = m.id 
    LEFT JOIN inv_warehouse w ON s.warehouse_id = w.id 
    LEFT JOIN inv_location l ON s.location_id = l.id 
    WHERE s.is_deleted = 0 
    ORDER BY s.created_at DESC
  `)
}

export async function findStockById(id: number): Promise<StockRow | null> {
  return queryOne<StockRow>('SELECT * FROM inv_stock WHERE id = ? AND is_deleted = 0', [id])
}

export async function findStockByMaterialWarehouse(materialId: number, warehouseId: number, locationId?: number, batchNo?: string): Promise<StockRow | null> {
  let sql = 'SELECT * FROM inv_stock WHERE material_id = ? AND warehouse_id = ? AND is_deleted = 0'
  const params: any[] = [materialId, warehouseId]
  if (locationId !== undefined) {
    sql += ' AND location_id = ?'
    params.push(locationId)
  }
  if (batchNo) {
    sql += ' AND batch_no = ?'
    params.push(batchNo)
  }
  return queryOne<StockRow>(sql, params)
}

export async function createStock(data: Partial<StockRow>): Promise<number> {
  const fields = Object.keys(data)
  const values = Object.values(data)
  const placeholders = fields.map(() => '?').join(', ')
  return insert(`INSERT INTO inv_stock (${fields.join(', ')}) VALUES (${placeholders})`, values)
}

export async function updateStock(id: number, data: Partial<StockRow>): Promise<number> {
  const fields = Object.keys(data).map(f => `${f} = ?`).join(', ')
  const values = [...Object.values(data), id]
  return update(`UPDATE inv_stock SET ${fields} WHERE id = ?`, values)
}

export async function softDeleteStock(id: number): Promise<number> {
  return update('UPDATE inv_stock SET is_deleted = 1 WHERE id = ?', [id])
}
