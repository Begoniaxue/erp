<template>
  <div class="stocktake-container">
    <div class="toolbar">
      <el-input
        v-model="searchKey"
        placeholder="搜索盘点单号"
        clearable
        style="width: 240px"
        :prefix-icon="Search"
        @clear="loadStocktakeList"
        @keyup.enter="loadStocktakeList"
      />
      <el-button type="primary" :icon="Plus" @click="openDialog()">新增盘点</el-button>
    </div>

    <el-table :data="filteredList" border stripe row-key="id" v-loading="loading">
      <el-table-column prop="stocktake_no" label="盘点单号" width="160" />
      <el-table-column prop="warehouse_name" label="仓库" width="140" />
      <el-table-column prop="stocktake_type" label="盘点类型" width="100">
        <template #default="{ row }">{{ getStocktakeTypeText(row.stocktake_type) }}</template>
      </el-table-column>
      <el-table-column prop="stocktake_date" label="盘点日期" width="120" />
      <el-table-column prop="profit_quantity" label="盘盈数量" width="100" align="right" />
      <el-table-column prop="loss_quantity" label="盘亏数量" width="100" align="right" />
      <el-table-column prop="status" label="状态" width="100" align="center">
        <template #default="{ row }">
          <el-tag :type="getStatusTagType(row.status)">{{ getStatusText(row.status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="320" align="center" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" :icon="View" @click="viewDetail(row)">详情</el-button>
          <el-button link type="primary" v-if="row.status === 1" @click="openDialog(row)">编辑</el-button>
          <el-button link type="warning" v-if="row.status === 1" @click="handleAudit(row, 2)">开始盘点</el-button>
          <el-button link type="success" v-if="row.status === 2" @click="handleAudit(row, 3)">完成审核</el-button>
          <el-button link type="danger" v-if="row.status === 1" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑盘点单' : '新增盘点单'"
      width="1000px"
      :close-on-click-modal="false"
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="盘点单号" prop="stocktake_no">
              <el-input v-model="form.stocktake_no" placeholder="请输入盘点单号" :disabled="isEdit" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="盘点类型" prop="stocktake_type">
              <el-select v-model="form.stocktake_type" placeholder="请选择盘点类型" style="width: 100%">
                <el-option label="全盘" :value="1" />
                <el-option label="抽盘" :value="2" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="仓库" prop="warehouse_id">
              <el-select v-model="form.warehouse_id" placeholder="请选择仓库" style="width: 100%">
                <el-option
                  v-for="wh in warehouses"
                  :key="wh.id"
                  :label="wh.warehouse_name"
                  :value="wh.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="盘点日期" prop="stocktake_date">
              <el-date-picker v-model="form.stocktake_date" type="date" style="width: 100%" value-format="YYYY-MM-DD" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="明细">
          <el-table :data="form.items" border size="small">
            <el-table-column label="物料名称" min-width="140">
              <template #default="{ row }">
                <el-select v-model="row.material_id" placeholder="请选择" style="width: 100%" @change="onMaterialChange(row)">
                  <el-option
                    v-for="m in materials"
                    :key="m.id"
                    :label="m.material_name"
                    :value="m.id"
                  />
                </el-select>
              </template>
            </el-table-column>
            <el-table-column label="规格" width="100">
              <template #default="{ row }">
                <el-input v-model="row.specification" placeholder="规格" />
              </template>
            </el-table-column>
            <el-table-column label="单位" width="70" align="center">
              <template #default="{ row }">
                <el-input v-model="row.unit" placeholder="单位" style="text-align: center" />
              </template>
            </el-table-column>
            <el-table-column label="系统数量" width="100" align="right">
              <template #default="{ row }">
                <el-input-number v-model="row.system_quantity" :min="0" style="width: 100%" @change="calculateDiff(row)" />
              </template>
            </el-table-column>
            <el-table-column label="实际数量" width="100" align="right">
              <template #default="{ row }">
                <el-input-number v-model="row.actual_quantity" :min="0" style="width: 100%" @change="calculateDiff(row)" />
              </template>
            </el-table-column>
            <el-table-column label="差异数量" width="100" align="right">
              <template #default="{ row }">
                <span :class="{ 'text-green': row.diff_quantity > 0, 'text-red': row.diff_quantity < 0 }">
                  {{ row.diff_quantity }}
                </span>
              </template>
            </el-table-column>
            <el-table-column label="单价" width="100" align="right">
              <template #default="{ row }">
                <el-input-number v-model="row.unit_price" :min="0" :precision="2" style="width: 100%" @change="calculateDiff(row)" />
              </template>
            </el-table-column>
            <el-table-column label="差异金额" width="110" align="right">
              <template #default="{ row }">
                <span :class="{ 'text-green': row.diff_amount > 0, 'text-red': row.diff_amount < 0 }">
                  ¥{{ row.diff_amount }}
                </span>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="70" align="center">
              <template #default="{ $index }">
                <el-button link type="danger" @click="removeItem($index)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
          <el-button type="primary" size="small" style="margin-top: 10px" @click="addItem">
            <el-icon><Plus /></el-icon> 添加明细
          </el-button>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" type="textarea" :rows="2" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmit">确认</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="detailVisible" title="盘点单详情" width="900px">
      <el-descriptions :column="2" border v-if="currentItem">
        <el-descriptions-item label="盘点单号">{{ currentItem.stocktake_no }}</el-descriptions-item>
        <el-descriptions-item label="盘点类型">{{ getStocktakeTypeText(currentItem.stocktake_type) }}</el-descriptions-item>
        <el-descriptions-item label="仓库">{{ currentItem.warehouse_name }}</el-descriptions-item>
        <el-descriptions-item label="盘点日期">{{ currentItem.stocktake_date }}</el-descriptions-item>
        <el-descriptions-item label="盘盈数量">{{ currentItem.profit_quantity }}</el-descriptions-item>
        <el-descriptions-item label="盘亏数量">{{ currentItem.loss_quantity }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusTagType(currentItem.status)">{{ getStatusText(currentItem.status) }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="备注">{{ currentItem.remark }}</el-descriptions-item>
      </el-descriptions>
      <el-table :data="currentItems" border size="small" style="margin-top: 20px">
        <el-table-column prop="material_name" label="物料名称" min-width="140" />
        <el-table-column prop="specification" label="规格" width="100" />
        <el-table-column prop="unit" label="单位" width="70" align="center" />
        <el-table-column prop="system_quantity" label="系统数量" width="100" align="right" />
        <el-table-column prop="actual_quantity" label="实际数量" width="100" align="right" />
        <el-table-column label="差异数量" width="100" align="right">
          <template #default="{ row }">
            <span :class="{ 'text-green': row.diff_quantity > 0, 'text-red': row.diff_quantity < 0 }">
              {{ row.diff_quantity }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="unit_price" label="单价" width="100" align="right" />
        <el-table-column label="差异金额" width="110" align="right">
          <template #default="{ row }">
            <span :class="{ 'text-green': row.diff_amount > 0, 'text-red': row.diff_amount < 0 }">
              ¥{{ row.diff_amount }}
            </span>
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { Search, Plus, View } from '@element-plus/icons-vue'
import {
  getStocktakeList,
  getStocktakeById,
  createStocktake,
  updateStocktake,
  updateStocktakeStatus,
  deleteStocktake
} from '@/api/stocktake'
import {
  getWarehouseList,
  getMaterialList
} from '@/api/inventory'

interface StocktakeItem {
  id: number
  stocktake_no: string
  warehouse_id: number
  warehouse_name: string
  stocktake_type: number
  stocktake_date: string
  profit_quantity: number
  loss_quantity: number
  status: number
  remark: string
  items?: any[]
}

const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const detailVisible = ref(false)
const searchKey = ref('')
const currentId = ref(0)
const isEdit = ref(false)

const list = ref<StocktakeItem[]>([])
const warehouses = ref<any[]>([])
const materials = ref<any[]>([])
const currentItem = ref<any>(null)
const currentItems = ref<any[]>([])

const formRef = ref<FormInstance>()

const form = reactive({
  stocktake_no: '',
  warehouse_id: null as unknown as number,
  stocktake_type: null as unknown as number,
  stocktake_date: '',
  remark: '',
  items: [] as any[]
})

const rules: FormRules = {
  stocktake_no: [{ required: true, message: '请输入盘点单号', trigger: 'blur' }],
  warehouse_id: [{ required: true, message: '请选择仓库', trigger: 'change' }],
  stocktake_type: [{ required: true, message: '请选择盘点类型', trigger: 'change' }],
  stocktake_date: [{ required: true, message: '请选择盘点日期', trigger: 'change' }]
}

const filteredList = computed(() => {
  if (!searchKey.value) return list.value
  return list.value.filter(o => o.stocktake_no.includes(searchKey.value))
})

function getStocktakeTypeText(type: number): string {
  const map: Record<number, string> = {
    1: '全盘',
    2: '抽盘'
  }
  return map[type] || '未知'
}

function getStatusTagType(status: number): 'primary' | 'success' | 'warning' | 'info' | 'danger' | undefined {
  const map: Record<number, 'primary' | 'success' | 'warning' | 'info' | 'danger'> = {
    1: 'warning',
    2: 'primary',
    3: 'success',
    4: 'danger'
  }
  return map[status] || 'info'
}

function getStatusText(status: number): string {
  const map: Record<number, string> = {
    1: '待盘点',
    2: '盘点中',
    3: '已审核',
    4: '已取消'
  }
  return map[status] || '未知'
}

async function loadStocktakeList() {
  loading.value = true
  try {
    const res: any = await getStocktakeList()
    list.value = res.data || []
  } catch {
    ElMessage.error('获取盘点列表失败')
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

async function loadMaterials() {
  try {
    const res: any = await getMaterialList()
    materials.value = res.data || []
  } catch {
    ElMessage.error('获取物料列表失败')
  }
}

function openDialog(row?: StocktakeItem) {
  if (row) {
    isEdit.value = true
    currentId.value = row.id
    form.stocktake_no = row.stocktake_no
    form.warehouse_id = row.warehouse_id
    form.stocktake_type = row.stocktake_type
    form.stocktake_date = row.stocktake_date
    form.remark = row.remark
    form.items = row.items ? [...row.items] : []
  } else {
    isEdit.value = false
    currentId.value = 0
  }
  dialogVisible.value = true
}

function resetForm() {
  form.stocktake_no = ''
  form.warehouse_id = null as unknown as number
  form.stocktake_type = null as unknown as number
  form.stocktake_date = ''
  form.remark = ''
  form.items = []
  isEdit.value = false
  currentId.value = 0
  formRef.value?.resetFields()
}

function addItem() {
  form.items.push({
    material_id: null,
    material_name: '',
    specification: '',
    unit: '',
    system_quantity: 0,
    actual_quantity: 0,
    diff_quantity: 0,
    unit_price: 0,
    diff_amount: 0
  })
}

function removeItem(index: number) {
  form.items.splice(index, 1)
}

function onMaterialChange(row: any) {
  const material = materials.value.find(m => m.id === row.material_id)
  if (material) {
    row.material_name = material.material_name
    row.specification = material.specification
    row.unit = material.unit
    row.unit_price = material.unit_price || 0
    calculateDiff(row)
  }
}

function calculateDiff(row: any) {
  row.diff_quantity = Number(((row.actual_quantity || 0) - (row.system_quantity || 0)).toFixed(2))
  row.diff_amount = Number(((row.diff_quantity || 0) * (row.unit_price || 0)).toFixed(2))
}

async function handleSubmit() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  if (form.items.length === 0) {
    ElMessage.warning('请至少添加一条明细')
    return
  }

  submitLoading.value = true
  try {
    let profitQuantity = 0
    let lossQuantity = 0
    form.items.forEach(item => {
      const diff = item.diff_quantity || 0
      if (diff > 0) {
        profitQuantity += diff
      } else if (diff < 0) {
        lossQuantity += Math.abs(diff)
      }
    })
    const data = { ...form, profit_quantity: profitQuantity, loss_quantity: lossQuantity, status: 1 }

    if (isEdit.value) {
      await updateStocktake(currentId.value, data, form.items)
      ElMessage.success('更新成功')
    } else {
      await createStocktake(data, form.items)
      ElMessage.success('创建成功')
    }
    dialogVisible.value = false
    loadStocktakeList()
  } catch {
  } finally {
    submitLoading.value = false
  }
}

async function viewDetail(row: StocktakeItem) {
  try {
    const res: any = await getStocktakeById(row.id)
    currentItem.value = row
    currentItems.value = res.data?.items || []
    detailVisible.value = true
  } catch {
    ElMessage.error('获取详情失败')
  }
}

async function handleAudit(row: StocktakeItem, status: number) {
  const actionText = status === 2 ? '开始盘点' : '完成审核'
  try {
    await ElMessageBox.confirm(`确认${actionText}盘点单「${row.stocktake_no}」？`, '提示', { type: 'warning' })
    await updateStocktakeStatus(row.id, status)
    ElMessage.success(`${actionText}成功`)
    loadStocktakeList()
  } catch {
  }
}

async function handleDelete(row: StocktakeItem) {
  try {
    await ElMessageBox.confirm(`确认删除盘点单「${row.stocktake_no}」？`, '提示', { type: 'warning' })
    await deleteStocktake(row.id)
    ElMessage.success('删除成功')
    loadStocktakeList()
  } catch {
  }
}

onMounted(() => {
  loadStocktakeList()
  loadWarehouses()
  loadMaterials()
})
</script>

<style scoped>
.stocktake-container {
  padding: 20px;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.text-green {
  color: #67c23a;
}

.text-red {
  color: #f56c6c;
}
</style>
