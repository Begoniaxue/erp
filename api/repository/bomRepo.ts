import { query, queryOne, insert, update } from '../db.js'

export interface BomRow {
  id: number
  bom_code: string
  bom_name: string
  product_id: number
  product_name: string
  specification: string
  unit: string
  quantity: number
  version: string
  is_default: number
  status: number
  remark: string
  is_deleted: number
  created_at: string
  updated_at: string
}

export interface BomItemRow {
  id: number
  bom_id: number
  parent_id: number
  material_id: number
  material_name: string
  specification: string
  unit: string
  quantity: number
  loss_rate: number
  level: number
  remark: string
}

export interface BomItemTree extends BomItemRow {
  children?: BomItemTree[]
}

export async function findAllBoms(): Promise<BomRow[]> {
  return query<BomRow>('SELECT * FROM mrp_bom WHERE is_deleted = 0 ORDER BY created_at DESC')
}

export async function findBomById(id: number): Promise<BomRow | null> {
  return queryOne<BomRow>('SELECT * FROM mrp_bom WHERE id = ? AND is_deleted = 0', [id])
}

export async function findBomByCode(code: string): Promise<BomRow | null> {
  return queryOne<BomRow>('SELECT * FROM mrp_bom WHERE bom_code = ? AND is_deleted = 0', [code])
}

export async function findBomByProductId(productId: number): Promise<BomRow | null> {
  return queryOne<BomRow>('SELECT * FROM mrp_bom WHERE product_id = ? AND is_default = 1 AND is_deleted = 0', [productId])
}

export async function findBomItems(bomId: number): Promise<BomItemRow[]> {
  return query<BomItemRow>('SELECT * FROM mrp_bom_item WHERE bom_id = ? ORDER BY level ASC, parent_id ASC, id ASC', [bomId])
}

export async function findBomItemsByParentId(bomId: number, parentId: number): Promise<BomItemRow[]> {
  return query<BomItemRow>('SELECT * FROM mrp_bom_item WHERE bom_id = ? AND parent_id = ? ORDER BY id ASC', [bomId, parentId])
}

async function buildBomItemTree(items: BomItemRow[], parentId: number = 0): Promise<BomItemTree[]> {
  const children = items.filter(item => item.parent_id === parentId)
  return Promise.all(
    children.map(async item => ({
      ...item,
      children: await buildBomItemTree(items, item.id)
    }))
  )
}

export async function findBomItemTree(bomId: number): Promise<BomItemTree[]> {
  const items = await findBomItems(bomId)
  return buildBomItemTree(items, 0)
}

export async function findBomWithItemsById(id: number): Promise<(BomRow & { items: BomItemTree[] }) | null> {
  const bom = await findBomById(id)
  if (!bom) return null
  const items = await findBomItemTree(id)
  return { ...bom, items }
}

export async function createBom(data: Partial<BomRow>, items: BomItemRow[]): Promise<number> {
  const bomId = await insert(
    'INSERT INTO mrp_bom (bom_code, bom_name, product_id, product_name, specification, unit, quantity, version, is_default, status, remark) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [data.bom_code, data.bom_name, data.product_id, data.product_name, data.specification, data.unit, data.quantity || 1, data.version || '1.0', data.is_default || 0, data.status || 1, data.remark]
  )
  for (const item of items) {
    await insert(
      'INSERT INTO mrp_bom_item (bom_id, parent_id, material_id, material_name, specification, unit, quantity, loss_rate, level, remark) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [bomId, item.parent_id || 0, item.material_id, item.material_name, item.specification, item.unit, item.quantity, item.loss_rate || 0, item.level || 1, item.remark]
    )
  }
  return bomId
}

export async function updateBom(id: number, data: Partial<BomRow>, items: BomItemRow[]): Promise<number> {
  const fields = Object.keys(data).filter(f => f !== 'id').map(f => `${f} = ?`).join(', ')
  const values = [...Object.values(data).filter((_, i) => Object.keys(data)[i] !== 'id'), id]
  const result = await update(`UPDATE mrp_bom SET ${fields} WHERE id = ?`, values)
  
  await update('DELETE FROM mrp_bom_item WHERE bom_id = ?', [id])
  for (const item of items) {
    await insert(
      'INSERT INTO mrp_bom_item (bom_id, parent_id, material_id, material_name, specification, unit, quantity, loss_rate, level, remark) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [id, item.parent_id || 0, item.material_id, item.material_name, item.specification, item.unit, item.quantity, item.loss_rate || 0, item.level || 1, item.remark]
    )
  }
  return result
}

export async function updateBomStatus(id: number, status: number): Promise<number> {
  return update('UPDATE mrp_bom SET status = ? WHERE id = ?', [status, id])
}

export async function softDeleteBom(id: number): Promise<number> {
  return update('UPDATE mrp_bom SET is_deleted = 1 WHERE id = ?', [id])
}
