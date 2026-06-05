<template>
  <div class="stock-container">
    <div class="toolbar">
      <el-input
        v-model="searchMaterial"
        placeholder="搜索物料名称/编码"
        clearable
        style="width: 240px"
        :prefix-icon="Search"
        @clear="loadStocks"
        @keyup.enter="loadStocks"
      />
      <el-select v-model="searchWarehouseId" placeholder="选择仓库" clearable style="width: 180px; margin-left: 10px">
        <el-option
          v-for="wh in warehouses"
          :key="wh.id"
          :label="wh.warehouse_name"
          :value="wh.id"
        />
      </el-select>
      <el-select v-model="searchLocationId" placeholder="选择库位" clearable style="width: 180px; margin-left: 10px">
        <el-option
          v-for="loc in locations"
          :key="loc.id"
          :label="loc.location_name"
          :value="loc.id"
        />
      </el-select>
      <el-button type="primary" :icon="Search" @click="loadStocks">查询</el-button>
      <el-button :icon="Download" @click="handleExport">导出</el-button>
    </div>

    <el-table :data="filteredStocks" border stripe row-key="id" v-loading="loading">
      <el-table-column prop="material_code" label="物料编码" width="140" />
      <el-table-column prop="material_name" label="物料名称" min-width="180" />
      <el-table-column prop="warehouse_name" label="仓库" width="140" />
      <el-table-column prop="location_name" label="库位" width="140" />
      <el-table-column prop="batch_no" label="批次号" width="140" />
      <el-table-column prop="quantity" label="库存数量" width="120" align="right">
        <template #default="{ row }">
          <span :class="getQuantityClass(row)">{{ row.quantity }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="available_quantity" label="可用数量" width="120" align="right" />
      <el-table-column prop="frozen_quantity" label="冻结数量" width="120" align="right">
        <template #default="{ row }">
          <span v-if="row.frozen_quantity > 0" class="text-warning">{{ row.frozen_quantity }}</span>
          <span v-else>0</span>
        </template>
      </el-table-column>
      <el-table-column prop="unit_cost" label="单位成本" width="120" align="right">
        <template #default="{ row }">¥{{ row.unit_cost?.toFixed(2) }}</template>
      </el-table-column>
      <el-table-column prop="total_cost" label="总成本" width="120" align="right">
        <template #default="{ row }">¥{{ row.total_cost?.toFixed(2) }}</template>
      </el-table-column>
      <el-table-column label="库存状态" width="120" align="center">
        <template #default="{ row }">
          <el-tag :type="getStockStatusTag(row)">
            {{ getStockStatusText(row) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="120" align="center" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click="viewDetail(row)">详情</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog
      v-model="detailVisible"
      title="库存详情"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-descriptions :column="2" border v-if="currentStock">
        <el-descriptions-item label="物料编码">{{ currentStock.material_code }}</el-descriptions-item>
        <el-descriptions-item label="物料名称">{{ currentStock.material_name }}</el-descriptions-item>
        <el-descriptions-item label="仓库">{{ currentStock.warehouse_name }}</el-descriptions-item>
        <el-descriptions-item label="库位">{{ currentStock.location_name }}</el-descriptions-item>
        <el-descriptions-item label="批次号">{{ currentStock.batch_no }}</el-descriptions-item>
        <el-descriptions-item label="规格型号">{{ currentStock.specification || '-' }}</el-descriptions-item>
        <el-descriptions-item label="单位">{{ currentStock.unit || '-' }}</el-descriptions-item>
        <el-descriptions-item label="库存数量">{{ currentStock.quantity }}</el-descriptions-item>
        <el-descriptions-item label="可用数量">{{ currentStock.available_quantity }}</el-descriptions-item>
        <el-descriptions-item label="冻结数量">{{ currentStock.frozen_quantity }}</el-descriptions-item>
        <el-descriptions-item label="单位成本">¥{{ currentStock.unit_cost?.toFixed(2) }}</el-descriptions-item>
        <el-descriptions-item label="总成本">¥{{ currentStock.total_cost?.toFixed(2) }}</el-descriptions-item>
        <el-descriptions-item label="库存下限">{{ currentStock.min_stock || 0 }}</el-descriptions-item>
        <el-descriptions-item label="库存上限">{{ currentStock.max_stock || 0 }}</el-descriptions-item>
        <el-descriptions-item label="安全库存">{{ currentStock.safe_stock || 0 }}</el-descriptions-item>
        <el-descriptions-item label="入库时间">{{ currentStock.create_time || '-' }}</el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, type FormInstance } from 'element-plus'
import { Search, Download } from '@element-plus/icons-vue'
import {
  getStockList,
  getWarehouseList,
  getWarehouseLocationList,
  exportStock
} from '@/api/inventory'

interface StockItem {
  id: number
  material_id: number
  material_code: string
  material_name: string
  specification: string
  unit: string
  warehouse_id: number
  warehouse_name: string
  location_id: number
  location_name: string
  batch_no: string
  quantity: number
  available_quantity: number
  frozen_quantity: number
  unit_cost: number
  total_cost: number
  min_stock: number
  max_stock: number
  safe_stock: number
  create_time: string
}

interface WarehouseItem {
  id: number
  warehouse_name: string
}

interface LocationItem {
  id: number
  location_name: string
}

const loading = ref(false)
const detailVisible = ref(false)
const searchMaterial = ref('')
const searchWarehouseId = ref<number | null>(null)
const searchLocationId = ref<number | null>(null)

const stocks = ref<StockItem[]>([])
const warehouses = ref<WarehouseItem[]>([])
const locations = ref<LocationItem[]>([])
const currentStock = ref<StockItem | null>(null)

const filteredStocks = computed(() => {
  let result = stocks.value
  if (searchMaterial.value) {
    const keyword = searchMaterial.value.toLowerCase()
    result = result.filter(s =>
      s.material_name.toLowerCase().includes(keyword) ||
      s.material_code.toLowerCase().includes(keyword)
    )
  }
  if (searchWarehouseId.value) {
    result = result.filter(s => s.warehouse_id === searchWarehouseId.value)
  }
  if (searchLocationId.value) {
    result = result.filter(s => s.location_id === searchLocationId.value)
  }
  return result
})

function getQuantityClass(row: StockItem) {
  if (row.quantity <= row.min_stock) return 'text-danger'
  if (row.quantity >= row.max_stock) return 'text-warning'
  return ''
}

function getStockStatusTag(row: StockItem): 'primary' | 'success' | 'warning' | 'info' | 'danger' {
  if (row.quantity <= 0) return 'danger'
  if (row.quantity <= row.min_stock) return 'warning'
  if (row.quantity >= row.max_stock) return 'info'
  return 'success'
}

function getStockStatusText(row: StockItem): string {
  if (row.quantity <= 0) return '缺货'
  if (row.quantity <= row.min_stock) return '低于下限'
  if (row.quantity >= row.max_stock) return '高于上限'
  return '正常'
}

async function loadStocks() {
  loading.value = true
  try {
    const params: any = {}
    if (searchMaterial.value) params.keyword = searchMaterial.value
    if (searchWarehouseId.value) params.warehouse_id = searchWarehouseId.value
    if (searchLocationId.value) params.location_id = searchLocationId.value
    const res: any = await getStockList(params)
    stocks.value = res.data || []
  } catch {
    ElMessage.error('获取库存列表失败')
  } finally {
    loading.value = false
  }
}

async function loadWarehouses() {
  try {
    const res: any = await getWarehouseList()
    warehouses.value = res.data || []
  } catch {
    ElMessage.error('获取仓库列表失败')
  }
}

async function loadLocations() {
  try {
    const res: any = await getWarehouseLocationList()
    locations.value = res.data || []
  } catch {
    ElMessage.error('获取库位列表失败')
  }
}

function viewDetail(row: StockItem) {
  currentStock.value = row
  detailVisible.value = true
}

async function handleExport() {
  try {
    const params: any = {}
    if (searchMaterial.value) params.keyword = searchMaterial.value
    if (searchWarehouseId.value) params.warehouse_id = searchWarehouseId.value
    if (searchLocationId.value) params.location_id = searchLocationId.value
    const blob: any = await exportStock(params)
    const url = window.URL.createObjectURL(new Blob([blob]))
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', `库存报表_${new Date().getTime()}.xlsx`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    ElMessage.success('导出成功')
  } catch {
    ElMessage.error('导出失败')
  }
}

onMounted(() => {
  loadStocks()
  loadWarehouses()
  loadLocations()
})
</script>

<style scoped>
.stock-container {
  padding: 20px;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.text-danger {
  color: #f56c6c;
  font-weight: bold;
}

.text-warning {
  color: #e6a23c;
  font-weight: bold;
}
</style>
