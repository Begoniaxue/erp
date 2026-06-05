<template>
  <div class="ledger-container">
    <div class="toolbar">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="物料名称">
          <el-input
            v-model="searchForm.material_name"
            placeholder="请输入物料名称"
            clearable
            style="width: 180px"
          />
        </el-form-item>
        <el-form-item label="仓库">
          <el-select v-model="searchForm.warehouse_id" placeholder="请选择仓库" clearable style="width: 150px">
            <el-option
              v-for="wh in warehouses"
              :key="wh.id"
              :label="wh.warehouse_name"
              :value="wh.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="库位">
          <el-select v-model="searchForm.location_id" placeholder="请选择库位" clearable style="width: 150px">
            <el-option
              v-for="loc in locations"
              :key="loc.id"
              :label="loc.location_name"
              :value="loc.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="业务类型">
          <el-select v-model="searchForm.business_type" placeholder="请选择业务类型" clearable style="width: 150px">
            <el-option label="采购入库" value="采购入库" />
            <el-option label="销售出库" value="销售出库" />
            <el-option label="生产入库" value="生产入库" />
            <el-option label="生产领料" value="生产领料" />
            <el-option label="调拨入库" value="调拨入库" />
            <el-option label="调拨出库" value="调拨出库" />
            <el-option label="盘点调整" value="盘点调整" />
            <el-option label="其他入库" value="其他入库" />
            <el-option label="其他出库" value="其他出库" />
          </el-select>
        </el-form-item>
        <el-form-item label="操作时间">
          <el-date-picker
            v-model="searchForm.date_range"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            style="width: 260px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="loadLedgers">查询</el-button>
          <el-button :icon="Refresh" @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>
      <el-button :icon="Download" @click="handleExport">导出</el-button>
    </div>

    <el-table :data="filteredLedgers" border stripe row-key="id" v-loading="loading">
      <el-table-column prop="ledger_no" label="台账编号" width="160" />
      <el-table-column prop="material_name" label="物料名称" min-width="160" />
      <el-table-column prop="warehouse_name" label="仓库" width="120" />
      <el-table-column prop="location_name" label="库位" width="120" />
      <el-table-column prop="batch_no" label="批次号" width="140" />
      <el-table-column prop="business_type" label="业务类型" width="120" align="center">
        <template #default="{ row }">
          <el-tag :type="getBusinessTypeTag(row.business_type)">{{ row.business_type }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="business_no" label="业务单号" width="160" />
      <el-table-column prop="before_quantity" label="变动前数量" width="120" align="right" />
      <el-table-column prop="in_quantity" label="入库数量" width="110" align="right">
        <template #default="{ row }">
          <span v-if="row.in_quantity > 0" class="text-success">+{{ row.in_quantity }}</span>
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column prop="out_quantity" label="出库数量" width="110" align="right">
        <template #default="{ row }">
          <span v-if="row.out_quantity > 0" class="text-danger">-{{ row.out_quantity }}</span>
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column prop="after_quantity" label="变动后数量" width="120" align="right" />
      <el-table-column prop="operate_time" label="操作时间" width="180" align="center" />
      <el-table-column label="操作" width="100" align="center" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click="viewDetail(row)">详情</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-pagination
      v-model:current-page="pagination.page"
      v-model:page-size="pagination.pageSize"
      :total="filteredLedgers.length"
      :page-sizes="[10, 20, 50, 100]"
      layout="total, sizes, prev, pager, next, jumper"
      style="margin-top: 16px; justify-content: flex-end"
    />

    <el-dialog
      v-model="detailVisible"
      title="台账详情"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-descriptions :column="2" border v-if="currentLedger">
        <el-descriptions-item label="台账编号">{{ currentLedger.ledger_no }}</el-descriptions-item>
        <el-descriptions-item label="业务类型">
          <el-tag :type="getBusinessTypeTag(currentLedger.business_type)">{{ currentLedger.business_type }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="业务单号">{{ currentLedger.business_no }}</el-descriptions-item>
        <el-descriptions-item label="操作时间">{{ currentLedger.operate_time }}</el-descriptions-item>
        <el-descriptions-item label="物料名称">{{ currentLedger.material_name }}</el-descriptions-item>
        <el-descriptions-item label="规格型号">{{ currentLedger.specification || '-' }}</el-descriptions-item>
        <el-descriptions-item label="仓库">{{ currentLedger.warehouse_name }}</el-descriptions-item>
        <el-descriptions-item label="库位">{{ currentLedger.location_name }}</el-descriptions-item>
        <el-descriptions-item label="批次号">{{ currentLedger.batch_no }}</el-descriptions-item>
        <el-descriptions-item label="单位">{{ currentLedger.unit || '-' }}</el-descriptions-item>
        <el-descriptions-item label="变动前数量">
          <span class="text-info">{{ currentLedger.before_quantity }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="变动后数量">
          <span class="text-primary">{{ currentLedger.after_quantity }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="入库数量" v-if="currentLedger.in_quantity > 0">
          <span class="text-success">+{{ currentLedger.in_quantity }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="出库数量" v-if="currentLedger.out_quantity > 0">
          <span class="text-danger">-{{ currentLedger.out_quantity }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="单位成本">{{ currentLedger.unit_cost ? '¥' + currentLedger.unit_cost.toFixed(2) : '-' }}</el-descriptions-item>
        <el-descriptions-item label="操作员">{{ currentLedger.operator || '-' }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ currentLedger.remark || '-' }}</el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Search, Download, Refresh } from '@element-plus/icons-vue'
import {
  getWarehouseList,
  getWarehouseLocationList,
  exportLedger
} from '@/api/inventory'
import {
  getLedgerList
} from '@/api/ledger'

interface LedgerItem {
  id: number
  ledger_no: string
  material_id: number
  material_name: string
  specification: string
  unit: string
  warehouse_id: number
  warehouse_name: string
  location_id: number
  location_name: string
  batch_no: string
  business_type: string
  business_no: string
  before_quantity: number
  in_quantity: number
  out_quantity: number
  after_quantity: number
  unit_cost: number
  operate_time: string
  operator: string
  remark: string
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

const searchForm = reactive({
  material_name: '',
  warehouse_id: null as number | null,
  location_id: null as number | null,
  business_type: '',
  date_range: [] as string[]
})

const pagination = reactive({
  page: 1,
  pageSize: 20
})

const ledgers = ref<LedgerItem[]>([])
const warehouses = ref<WarehouseItem[]>([])
const locations = ref<LocationItem[]>([])
const currentLedger = ref<LedgerItem | null>(null)

const filteredLedgers = computed(() => {
  let result = ledgers.value
  if (searchForm.material_name) {
    result = result.filter(l => l.material_name.includes(searchForm.material_name))
  }
  if (searchForm.warehouse_id) {
    result = result.filter(l => l.warehouse_id === searchForm.warehouse_id)
  }
  if (searchForm.location_id) {
    result = result.filter(l => l.location_id === searchForm.location_id)
  }
  if (searchForm.business_type) {
    result = result.filter(l => l.business_type === searchForm.business_type)
  }
  if (searchForm.date_range && searchForm.date_range.length === 2) {
    const [start, end] = searchForm.date_range
    result = result.filter(l => {
      const date = l.operate_time.split(' ')[0]
      return date >= start && date <= end
    })
  }
  return result
})

function getBusinessTypeTag(type: string): 'primary' | 'success' | 'warning' | 'info' | 'danger' {
  const inTypes = ['采购入库', '生产入库', '调拨入库', '其他入库', '盘点调整']
  const outTypes = ['销售出库', '生产领料', '调拨出库', '其他出库']
  if (inTypes.includes(type)) return 'success'
  if (outTypes.includes(type)) return 'danger'
  return 'info'
}

async function loadLedgers() {
  loading.value = true
  try {
    const params: any = {}
    if (searchForm.material_name) params.material_name = searchForm.material_name
    if (searchForm.warehouse_id) params.warehouse_id = searchForm.warehouse_id
    if (searchForm.location_id) params.location_id = searchForm.location_id
    if (searchForm.business_type) params.business_type = searchForm.business_type
    if (searchForm.date_range && searchForm.date_range.length === 2) {
      params.start_date = searchForm.date_range[0]
      params.end_date = searchForm.date_range[1]
    }
    const res: any = await getLedgerList(params)
    ledgers.value = res.data || []
  } catch {
    ElMessage.error('获取台账列表失败')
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

function resetSearch() {
  searchForm.material_name = ''
  searchForm.warehouse_id = null
  searchForm.location_id = null
  searchForm.business_type = ''
  searchForm.date_range = []
  loadLedgers()
}

function viewDetail(row: LedgerItem) {
  currentLedger.value = row
  detailVisible.value = true
}

async function handleExport() {
  try {
    const params: any = {}
    if (searchForm.material_name) params.material_name = searchForm.material_name
    if (searchForm.warehouse_id) params.warehouse_id = searchForm.warehouse_id
    if (searchForm.location_id) params.location_id = searchForm.location_id
    if (searchForm.business_type) params.business_type = searchForm.business_type
    if (searchForm.date_range && searchForm.date_range.length === 2) {
      params.start_date = searchForm.date_range[0]
      params.end_date = searchForm.date_range[1]
    }
    const blob: any = await exportLedger(params)
    const url = window.URL.createObjectURL(new Blob([blob]))
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', `库存台账_${new Date().getTime()}.xlsx`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    ElMessage.success('导出成功')
  } catch {
    ElMessage.error('导出失败')
  }
}

onMounted(() => {
  loadLedgers()
  loadWarehouses()
  loadLocations()
})
</script>

<style scoped>
.ledger-container {
  padding: 20px;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 16px;
}

.search-form {
  margin: 0;
}

.text-success {
  color: #67c23a;
  font-weight: bold;
}

.text-danger {
  color: #f56c6c;
  font-weight: bold;
}

.text-info {
  color: #909399;
  font-weight: bold;
}

.text-primary {
  color: #409eff;
  font-weight: bold;
}
</style>
