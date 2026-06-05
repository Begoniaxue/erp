import * as inventoryRepo from '../repository/inventoryRepo.js'
import * as ledgerService from './ledgerService.js'

export async function getWarehouseList() {
  return inventoryRepo.findAllWarehouses()
}

export async function getWarehouseById(id: number) {
  return inventoryRepo.findWarehouseById(id)
}

export async function createWarehouse(data: any) {
  const existing = await inventoryRepo.findWarehouseByCode(data.warehouse_code)
  if (existing) {
    throw new Error('仓库编码已存在')
  }
  return inventoryRepo.createWarehouse(data)
}

export async function updateWarehouse(id: number, data: any) {
  const existing = await inventoryRepo.findWarehouseByCode(data.warehouse_code)
  if (existing && existing.id !== id) {
    throw new Error('仓库编码已存在')
  }
  return inventoryRepo.updateWarehouse(id, data)
}

export async function updateWarehouseStatus(id: number, status: number) {
  return inventoryRepo.updateWarehouse(id, { status })
}

export async function deleteWarehouse(id: number) {
  return inventoryRepo.softDeleteWarehouse(id)
}

export async function getLocationList() {
  return inventoryRepo.findAllLocations()
}

export async function getLocationById(id: number) {
  return inventoryRepo.findLocationById(id)
}

export async function getLocationsByWarehouseId(warehouseId: number) {
  return inventoryRepo.findLocationsByWarehouseId(warehouseId)
}

export async function createLocation(data: any) {
  const existing = await inventoryRepo.findLocationByCode(data.location_code)
  if (existing) {
    throw new Error('库位编码已存在')
  }
  return inventoryRepo.createLocation(data)
}

export async function updateLocation(id: number, data: any) {
  const existing = await inventoryRepo.findLocationByCode(data.location_code)
  if (existing && existing.id !== id) {
    throw new Error('库位编码已存在')
  }
  return inventoryRepo.updateLocation(id, data)
}

export async function updateLocationStatus(id: number, status: number) {
  return inventoryRepo.updateLocation(id, { status })
}

export async function deleteLocation(id: number) {
  return inventoryRepo.softDeleteLocation(id)
}

export async function getMaterialCategoryList() {
  return inventoryRepo.findAllMaterialCategories()
}

export async function getMaterialCategoryById(id: number) {
  return inventoryRepo.findMaterialCategoryById(id)
}

export async function createMaterialCategory(data: any) {
  const existing = await inventoryRepo.findMaterialCategoryByCode(data.category_code)
  if (existing) {
    throw new Error('物料分类编码已存在')
  }
  return inventoryRepo.createMaterialCategory(data)
}

export async function updateMaterialCategory(id: number, data: any) {
  const existing = await inventoryRepo.findMaterialCategoryByCode(data.category_code)
  if (existing && existing.id !== id) {
    throw new Error('物料分类编码已存在')
  }
  return inventoryRepo.updateMaterialCategory(id, data)
}

export async function updateMaterialCategoryStatus(id: number, status: number) {
  return inventoryRepo.updateMaterialCategory(id, { status })
}

export async function deleteMaterialCategory(id: number) {
  return inventoryRepo.softDeleteMaterialCategory(id)
}

export async function getMaterialList() {
  return inventoryRepo.findAllMaterials()
}

export async function getMaterialById(id: number) {
  return inventoryRepo.findMaterialById(id)
}

export async function createMaterial(data: any) {
  const existing = await inventoryRepo.findMaterialByCode(data.material_code)
  if (existing) {
    throw new Error('物料编码已存在')
  }
  return inventoryRepo.createMaterial(data)
}

export async function updateMaterial(id: number, data: any) {
  const existing = await inventoryRepo.findMaterialByCode(data.material_code)
  if (existing && existing.id !== id) {
    throw new Error('物料编码已存在')
  }
  return inventoryRepo.updateMaterial(id, data)
}

export async function updateMaterialStatus(id: number, status: number) {
  return inventoryRepo.updateMaterial(id, { status })
}

export async function deleteMaterial(id: number) {
  return inventoryRepo.softDeleteMaterial(id)
}

export async function getStockList() {
  return inventoryRepo.findAllStock()
}

export async function getStockById(id: number) {
  return inventoryRepo.findStockById(id)
}

export async function getStockByMaterialWarehouse(materialId: number, warehouseId: number, locationId?: number, batchNo?: string) {
  return inventoryRepo.findStockByMaterialWarehouse(materialId, warehouseId, locationId, batchNo)
}

export async function getStockWarningList() {
  const stockList = await inventoryRepo.findAllStock()
  const warningList = []
  for (const stock of stockList) {
    const material = await inventoryRepo.findMaterialById(stock.material_id)
    if (material) {
      if (stock.available_quantity <= material.min_stock) {
        warningList.push({
          ...stock,
          warning_type: 'min_stock',
          warning_msg: `库存低于最低库存(最低: ${material.min_stock})`
        })
      } else if (stock.available_quantity >= material.max_stock) {
        warningList.push({
          ...stock,
          warning_type: 'max_stock',
          warning_msg: `库存高于最高库存(最高: ${material.max_stock})`
        })
      } else if (stock.available_quantity <= material.safe_stock) {
        warningList.push({
          ...stock,
          warning_type: 'safe_stock',
          warning_msg: `库存低于安全库存(安全: ${material.safe_stock})`
        })
      }
    }
  }
  return warningList
}

export async function getStockWarningById(id: number) {
  const stock = await inventoryRepo.findStockById(id)
  if (!stock) return null
  const material = await inventoryRepo.findMaterialById(stock.material_id)
  if (!material) return null
  let warningType = ''
  let warningMsg = ''
  if (stock.available_quantity <= material.min_stock) {
    warningType = 'min_stock'
    warningMsg = `库存低于最低库存(最低: ${material.min_stock})`
  } else if (stock.available_quantity >= material.max_stock) {
    warningType = 'max_stock'
    warningMsg = `库存高于最高库存(最高: ${material.max_stock})`
  } else if (stock.available_quantity <= material.safe_stock) {
    warningType = 'safe_stock'
    warningMsg = `库存低于安全库存(安全: ${material.safe_stock})`
  }
  return { ...stock, warning_type: warningType, warning_msg: warningMsg }
}

export async function updateStockQuantity(
  materialId: number,
  warehouseId: number,
  locationId: number,
  batchNo: string,
  quantity: number,
  unitPrice: number,
  operatorId: number,
  businessType: string,
  businessNo: string,
  remark?: string
) {
  let stock = await inventoryRepo.findStockByMaterialWarehouse(materialId, warehouseId, locationId, batchNo)
  const beforeQuantity = stock ? stock.available_quantity : 0
  const afterQuantity = beforeQuantity + quantity

  if (afterQuantity < 0) {
    throw new Error('库存数量不足')
  }

  if (!stock) {
    if (quantity <= 0) {
      throw new Error('库存不存在，无法减少')
    }
    const stockData: any = {
      material_id: materialId,
      warehouse_id: warehouseId,
      location_id: locationId,
      batch_no: batchNo,
      quantity: afterQuantity,
      available_quantity: afterQuantity,
      frozen_quantity: 0,
      unit_cost: unitPrice,
      total_cost: afterQuantity * unitPrice
    }
    if (quantity > 0) {
      stockData.last_in_date = new Date().toISOString()
    }
    if (quantity < 0) {
      stockData.last_out_date = new Date().toISOString()
    }
    await inventoryRepo.createStock(stockData)
  } else {
    const totalQuantity = stock.quantity + quantity
    const totalCost = stock.total_cost + quantity * unitPrice
    const newUnitCost = totalQuantity > 0 ? totalCost / totalQuantity : stock.unit_cost
    const updateData: any = {
      quantity: totalQuantity,
      available_quantity: afterQuantity,
      unit_cost: newUnitCost,
      total_cost: totalCost
    }
    if (quantity > 0) {
      updateData.last_in_date = new Date().toISOString()
    }
    if (quantity < 0) {
      updateData.last_out_date = new Date().toISOString()
    }
    await inventoryRepo.updateStock(stock.id, updateData)
  }

  const inQuantity = quantity > 0 ? quantity : 0
  const outQuantity = quantity < 0 ? -quantity : 0

  await ledgerService.createLedger({
    material_id: materialId,
    warehouse_id: warehouseId,
    location_id: locationId,
    batch_no: batchNo,
    business_type: businessType,
    business_no: businessNo,
    before_quantity: beforeQuantity,
    in_quantity: inQuantity,
    out_quantity: outQuantity,
    after_quantity: afterQuantity,
    unit_price: unitPrice,
    amount: quantity * unitPrice,
    operator_id: operatorId,
    remark: remark
  })

  return true
}

export async function handleStockWarning(id: number, data: any) {
  return true
}

export async function exportStock() {
  return inventoryRepo.findAllStock()
}
