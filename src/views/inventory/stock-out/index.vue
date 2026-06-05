<template>
  <div class="stock-out-container">
    <div class="toolbar">
      <el-input
        v-model="searchKey"
        placeholder="搜索出库单号"
        clearable
        style="width: 240px"
        :prefix-icon="Search"
        @clear="loadStockOutList"
        @keyup.enter="loadStockOutList"
      />
      <el-button type="primary" :icon="Plus" @click="openDialog()">新增出库</el-button>
    </div>

    <el-table :data="filteredList" border stripe row-key="id" v-loading="loading">
      <el-table-column prop="out_no" label="出库单号" width="160" />
      <el-table-column prop="out_type" label="出库类型" width="120">
        <template #default="{ row }">{{ getOutTypeText(row.out_type) }}</template>
      </el-table-column>
      <el-table-column prop="warehouse_name" label="仓库" width="140" />
      <el-table-column prop="out_date" label="出库日期" width="120" />
      <el-table-column prop="total_quantity" label="总数量" width="100" align="right" />
      <el-table-column prop="total_amount" label="总金额" width="120" align="right">
        <template #default="{ row }">¥{{ row.total_amount }}</template>
      </el-table-column>
      <el-table-column prop="status" label="状态" width="100" align="center">
        <template #default="{ row }">
          <el-tag :type="getStatusTagType(row.status)">{{ getStatusText(row.status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="280" align="center" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" :icon="View" @click="viewDetail(row)">详情</el-button>
          <el-button link type="primary" v-if="row.status === 1" @click="openDialog(row)">编辑</el-button>
          <el-button link type="success" v-if="row.status === 1" @click="handleAudit(row)">审核</el-button>
          <el-button link type="danger" v-if="row.status === 1" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑出库单' : '新增出库单'"
      width="900px"
      :close-on-click-modal="false"
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="出库单号" prop="out_no">
              <el-input v-model="form.out_no" placeholder="请输入出库单号" :disabled="isEdit" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="出库类型" prop="out_type">
              <el-select v-model="form.out_type" placeholder="请选择出库类型" style="width: 100%">
                <el-option label="销售出库" :value="1" />
                <el-option label="生产领料" :value="2" />
                <el-option label="调拨出库" :value="3" />
                <el-option label="退货出库" :value="4" />
                <el-option label="报废出库" :value="5" />
                <el-option label="其他" :value="6" />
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
            <el-form-item label="出库日期" prop="out_date">
              <el-date-picker v-model="form.out_date" type="date" style="width: 100%" value-format="YYYY-MM-DD" />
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
            <el-table-column label="数量" width="100" align="right">
              <template #default="{ row }">
                <el-input-number v-model="row.quantity" :min="0" style="width: 100%" @change="calculateAmount(row)" />
              </template>
            </el-table-column>
            <el-table-column label="单价" width="100" align="right">
              <template #default="{ row }">
                <el-input-number v-model="row.unit_price" :min="0" :precision="2" style="width: 100%" @change="calculateAmount(row)" />
              </template>
            </el-table-column>
            <el-table-column label="金额" width="100" align="right">
              <template #default="{ row }">¥{{ row.amount }}</template>
            </el-table-column>
            <el-table-column label="批次号" width="120">
              <template #default="{ row }">
                <el-input v-model="row.batch_no" placeholder="批次号" />
              </template>
            </el-table-column>
            <el-table-column label="库位" width="120">
              <template #default="{ row }">
                <el-select v-model="row.location_id" placeholder="请选择" style="width: 100%">
                  <el-option
                    v-for="loc in locations"
                    :key="loc.id"
                    :label="loc.location_name"
                    :value="loc.id"
                  />
                </el-select>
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

    <el-dialog v-model="detailVisible" title="出库单详情" width="800px">
      <el-descriptions :column="2" border v-if="currentItem">
        <el-descriptions-item label="出库单号">{{ currentItem.out_no }}</el-descriptions-item>
        <el-descriptions-item label="出库类型">{{ getOutTypeText(currentItem.out_type) }}</el-descriptions-item>
        <el-descriptions-item label="仓库">{{ currentItem.warehouse_name }}</el-descriptions-item>
        <el-descriptions-item label="出库日期">{{ currentItem.out_date }}</el-descriptions-item>
        <el-descriptions-item label="总数量">{{ currentItem.total_quantity }}</el-descriptions-item>
        <el-descriptions-item label="总金额">¥{{ currentItem.total_amount }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusTagType(currentItem.status)">{{ getStatusText(currentItem.status) }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="备注">{{ currentItem.remark }}</el-descriptions-item>
      </el-descriptions>
      <el-table :data="currentItems" border size="small" style="margin-top: 20px">
        <el-table-column prop="material_name" label="物料名称" min-width="140" />
        <el-table-column prop="specification" label="规格" width="100" />
        <el-table-column prop="unit" label="单位" width="70" align="center" />
        <el-table-column prop="quantity" label="数量" width="100" align="right" />
        <el-table-column prop="unit_price" label="单价" width="100" align="right" />
        <el-table-column prop="amount" label="金额" width="100" align="right" />
        <el-table-column prop="batch_no" label="批次号" width="120" />
        <el-table-column prop="location_name" label="库位" width="120" />
      </el-table>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { Search, Plus, View } from '@element-plus/icons-vue'
import {
  getStockOutList,
  getStockOutById,
  createStockOut,
  updateStockOut,
  auditStockOut,
  deleteStockOut
} from '@/api/stockOut'
import {
  getWarehouseList,
  getWarehouseLocationList,
  getMaterialList
} from '@/api/inventory'

interface StockOutItem {
  id: number
  out_no: string
  out_type: number
  warehouse_id: number
  warehouse_name: string
  out_date: string
  total_quantity: number
  total_amount: number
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

const list = ref<StockOutItem[]>([])
const warehouses = ref<any[]>([])
const locations = ref<any[]>([])
const materials = ref<any[]>([])
const currentItem = ref<any>(null)
const currentItems = ref<any[]>([])

const formRef = ref<FormInstance>()

const form = reactive({
  out_no: '',
  out_type: null as unknown as number,
  warehouse_id: null as unknown as number,
  out_date: '',
  remark: '',
  items: [] as any[]
})

const rules: FormRules = {
  out_no: [{ required: true, message: '请输入出库单号', trigger: 'blur' }],
  out_type: [{ required: true, message: '请选择出库类型', trigger: 'change' }],
  warehouse_id: [{ required: true, message: '请选择仓库', trigger: 'change' }],
  out_date: [{ required: true, message: '请选择出库日期', trigger: 'change' }]
}

const filteredList = computed(() => {
  if (!searchKey.value) return list.value
  return list.value.filter(o => o.out_no.includes(searchKey.value))
})

function getOutTypeText(type: number): string {
  const map: Record<number, string> = {
    1: '销售出库',
    2: '生产领料',
    3: '调拨出库',
    4: '退货出库',
    5: '报废出库',
    6: '其他'
  }
  return map[type] || '未知'
}

function getStatusTagType(status: number): 'primary' | 'success' | 'warning' | 'info' | 'danger' | undefined {
  const map: Record<number, 'primary' | 'success' | 'warning' | 'info' | 'danger'> = {
    1: 'warning',
    2: 'success',
    3: 'danger'
  }
  return map[status] || 'info'
}

function getStatusText(status: number): string {
  const map: Record<number, string> = {
    1: '待审核',
    2: '已审核',
    3: '已取消'
  }
  return map[status] || '未知'
}

async function loadStockOutList() {
  loading.value = true
  try {
    const res: any = await getStockOutList()
    list.value = res.data || []
  } catch {
    ElMessage.error('获取出库列表失败')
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

async function loadMaterials() {
  try {
    const res: any = await getMaterialList()
    materials.value = res.data || []
  } catch {
    ElMessage.error('获取物料列表失败')
  }
}

function openDialog(row?: StockOutItem) {
  if (row) {
    isEdit.value = true
    currentId.value = row.id
    form.out_no = row.out_no
    form.out_type = row.out_type
    form.warehouse_id = row.warehouse_id
    form.out_date = row.out_date
    form.remark = row.remark
    form.items = row.items ? [...row.items] : []
  } else {
    isEdit.value = false
    currentId.value = 0
  }
  dialogVisible.value = true
}

function resetForm() {
  form.out_no = ''
  form.out_type = null as unknown as number
  form.warehouse_id = null as unknown as number
  form.out_date = ''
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
    quantity: 1,
    unit_price: 0,
    amount: 0,
    batch_no: '',
    location_id: null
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
    calculateAmount(row)
  }
}

function calculateAmount(row: any) {
  row.amount = Number(((row.quantity || 0) * (row.unit_price || 0)).toFixed(2))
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
    const totalQuantity = form.items.reduce((sum, item) => sum + (item.quantity || 0), 0)
    const totalAmount = form.items.reduce((sum, item) => sum + (item.amount || 0), 0)
    const data = { ...form, total_quantity: totalQuantity, total_amount: totalAmount, status: 1 }

    if (isEdit.value) {
      await updateStockOut(currentId.value, data, form.items)
      ElMessage.success('更新成功')
    } else {
      await createStockOut(data, form.items)
 ElMessage.success('创建成功')
    }
    dialogVisible.value = false
    loadStockOutList()
  } catch {
  } finally {
    submitLoading.value = false
  }
}

async function viewDetail(row: StockOutItem) {
  try {
    const res: any = await getStockOutById(row.id)
    currentItem.value = row
    currentItems.value = res.data?.items || []
    detailVisible.value = true
  } catch {
    ElMessage.error('获取详情失败')
  }
}

async function handleAudit(row: StockOutItem) {
  try {
    await ElMessageBox.confirm(`确认审核出库单「${row.out_no}」？`, '提示', { type: 'warning' })
    await auditStockOut(row.id)
    ElMessage.success('审核成功')
    loadStockOutList()
  } catch {
  }
}

async function handleDelete(row: StockOutItem) {
  try {
    await ElMessageBox.confirm(`确认删除出库单「${row.out_no}」？`, '提示', { type: 'warning' })
    await deleteStockOut(row.id)
    ElMessage.success('删除成功')
    loadStockOutList()
  } catch {
  }
}

onMounted(() => {
  loadStockOutList()
  loadWarehouses()
  loadLocations()
  loadMaterials()
})
</script>

<style scoped>
.stock-out-container {
  padding: 20px;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
</style>
