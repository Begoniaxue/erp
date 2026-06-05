<template>
  <div class="picking-container">
    <div class="toolbar">
      <el-input
        v-model="searchKey"
        placeholder="搜索领料单号/工单号"
        clearable
        style="width: 240px"
        :prefix-icon="Search"
        @clear="loadPickings"
        @keyup.enter="loadPickings"
      />
      <el-button type="primary" :icon="Plus" @click="openDialog()">新增领料</el-button>
    </div>

    <el-table :data="filteredPickings" border stripe row-key="id" v-loading="loading">
      <el-table-column prop="picking_no" label="领料单号" width="160" />
      <el-table-column prop="work_order_no" label="工单号" width="140" />
      <el-table-column prop="warehouse_name" label="仓库" width="120" />
      <el-table-column prop="picking_date" label="领料日期" width="120" />
      <el-table-column prop="total_quantity" label="总数量" width="100" align="right" />
      <el-table-column prop="total_amount" label="总金额" width="120" align="right">
        <template #default="{ row }">¥{{ row.total_amount }}</template>
      </el-table-column>
      <el-table-column prop="operator_name" label="操作员" width="100" />
      <el-table-column prop="status" label="状态" width="120" align="center">
        <template #default="{ row }">
          <el-tag :type="getStatusTagType(row.status)">{{ getStatusText(row.status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="280" align="center" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" :icon="View" @click="viewDetail(row)">详情</el-button>
          <el-button link type="primary" v-if="row.status === 1" @click="openDialog(row)">编辑</el-button>
          <el-button link type="success" v-if="row.status === 1" @click="updateStatus(row.id, 2)">审核</el-button>
          <el-button link type="danger" v-if="row.status === 1" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑领料单' : '新增领料单'"
      width="900px"
      :close-on-click-modal="false"
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="领料单号" prop="picking_no">
              <el-input v-model="form.picking_no" placeholder="请输入领料单号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="工单号" prop="work_order_no">
              <el-select v-model="form.work_order_no" placeholder="请选择工单" style="width: 100%" @change="onWorkOrderChange">
                <el-option
                  v-for="workOrder in workOrders"
                  :key="workOrder.id"
                  :label="workOrder.work_order_no"
                  :value="workOrder.work_order_no"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="仓库" prop="warehouse_id">
              <el-select v-model="form.warehouse_id" placeholder="请选择仓库" style="width: 100%" @change="onWarehouseChange">
                <el-option
                  v-for="warehouse in warehouses"
                  :key="warehouse.id"
                  :label="warehouse.warehouse_name"
                  :value="warehouse.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="领料日期" prop="picking_date">
              <el-date-picker v-model="form.picking_date" type="date" style="width: 100%" value-format="YYYY-MM-DD" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="操作员" prop="operator_name">
          <el-input v-model="form.operator_name" placeholder="操作员" />
        </el-form-item>
        <el-form-item label="物料明细">
          <el-table :data="form.items" border size="small">
            <el-table-column label="物料名称" min-width="140">
              <template #default="{ row }">
                <el-select v-model="row.material_id" placeholder="请选择物料" style="width: 100%" @change="onMaterialChange(row)">
                  <el-option
                    v-for="material in materials"
                    :key="material.id"
                    :label="material.material_name"
                    :value="material.id"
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
                <el-input v-model="row.unit" placeholder="单位" />
              </template>
            </el-table-column>
            <el-table-column label="需求数量" width="100" align="right">
              <template #default="{ row }">
                <el-input-number v-model="row.required_quantity" :min="0" style="width: 100%" />
              </template>
            </el-table-column>
            <el-table-column label="实际数量" width="100" align="right">
              <template #default="{ row }">
                <el-input-number v-model="row.actual_quantity" :min="0" style="width: 100%" @change="calculateAmount(row)" />
              </template>
            </el-table-column>
            <el-table-column label="单价" width="100" align="right">
              <template #default="{ row }">
                <el-input-number v-model="row.unit_price" :min="0" :precision="2" style="width: 100%" @change="calculateAmount(row)" />
              </template>
            </el-table-column>
            <el-table-column label="金额" width="100" align="right">
              <template #default="{ row }">{{ row.amount }}</template>
            </el-table-column>
            <el-table-column label="批次号" width="120">
              <template #default="{ row }">
                <el-input v-model="row.batch_no" placeholder="批次号" />
              </template>
            </el-table-column>
            <el-table-column label="库位" width="100">
              <template #default="{ row }">
                <el-select v-model="row.location_id" placeholder="库位" style="width: 100%" @change="onLocationChange(row)">
                  <el-option
                    v-for="location in locations"
                    :key="location.id"
                    :label="location.location_name"
                    :value="location.id"
                  />
                </el-select>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="80" align="center">
              <template #default="{ $index }">
                <el-button link type="danger" @click="removeItem($index)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
          <el-button type="primary" size="small" style="margin-top: 10px" @click="addItem">
            <el-icon><Plus /></el-icon> 添加物料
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

    <el-dialog v-model="detailVisible" title="领料单详情" width="900px">
      <el-descriptions :column="2" border v-if="currentPicking">
        <el-descriptions-item label="领料单号">{{ currentPicking.picking_no }}</el-descriptions-item>
        <el-descriptions-item label="工单号">{{ currentPicking.work_order_no }}</el-descriptions-item>
        <el-descriptions-item label="仓库">{{ currentPicking.warehouse_name }}</el-descriptions-item>
        <el-descriptions-item label="领料日期">{{ currentPicking.picking_date }}</el-descriptions-item>
        <el-descriptions-item label="总数量">{{ currentPicking.total_quantity }}</el-descriptions-item>
        <el-descriptions-item label="总金额">¥{{ currentPicking.total_amount }}</el-descriptions-item>
        <el-descriptions-item label="操作员">{{ currentPicking.operator_name || '-' }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusTagType(currentPicking.status)">{{ getStatusText(currentPicking.status) }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ currentPicking.remark || '-' }}</el-descriptions-item>
      </el-descriptions>
      <el-table :data="currentPickingItems" border size="small" style="margin-top: 20px">
        <el-table-column prop="material_name" label="物料名称" />
        <el-table-column prop="specification" label="规格" width="100" />
        <el-table-column prop="unit" label="单位" width="70" align="center" />
        <el-table-column prop="required_quantity" label="需求数量" width="100" align="right" />
        <el-table-column prop="actual_quantity" label="实际数量" width="100" align="right" />
        <el-table-column prop="unit_price" label="单价" width="100" align="right" />
        <el-table-column prop="amount" label="金额" width="100" align="right" />
        <el-table-column prop="batch_no" label="批次号" width="120" />
        <el-table-column prop="location_name" label="库位" width="100" />
      </el-table>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { Search, Plus, View } from '@element-plus/icons-vue'
import {
  getPickingList,
  getPickingById,
  createPicking,
  updatePicking,
  updatePickingStatus,
  deletePicking,
  getWorkOrderList
} from '@/api/manufacturing'
import { getMaterialList, getWarehouseList, getWarehouseLocationList } from '@/api/inventory'

interface PickingItem {
  id: number
  picking_no: string
  work_order_no: string
  warehouse_id: number
  warehouse_name: string
  picking_date: string
  total_quantity: number
  total_amount: number
  status: number
  operator_name: string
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

const pickings = ref<PickingItem[]>([])
const workOrders = ref<any[]>([])
const materials = ref<any[]>([])
const warehouses = ref<any[]>([])
const locations = ref<any[]>([])
const currentPicking = ref<any>(null)
const currentPickingItems = ref<any[]>([])

const formRef = ref<FormInstance>()

const form = reactive({
  picking_no: '',
  work_order_no: '',
  warehouse_id: null as unknown as number,
  warehouse_name: '',
  picking_date: '',
  total_quantity: 0,
  total_amount: 0,
  operator_name: '',
  remark: '',
  items: [] as any[]
})

const rules: FormRules = {
  picking_no: [{ required: true, message: '请输入领料单号', trigger: 'blur' }],
  work_order_no: [{ required: true, message: '请选择工单', trigger: 'change' }],
  warehouse_id: [{ required: true, message: '请选择仓库', trigger: 'change' }],
  picking_date: [{ required: true, message: '请选择领料日期', trigger: 'change' }]
}

const filteredPickings = computed(() => {
  if (!searchKey.value) return pickings.value
  return pickings.value.filter(o =>
    o.picking_no.includes(searchKey.value) || o.work_order_no.includes(searchKey.value)
  )
})

type TagType = 'primary' | 'success' | 'warning' | 'info' | 'danger'

function getStatusTagType(status: number): TagType {
  const map: Record<number, TagType> = {
    1: 'warning',
    2: 'success',
    3: 'danger'
  }
  return map[status] || 'info'
}

function getStatusText(status: number): string {
  const map: Record<number, string> = {
    1: '待审核',
    2: '已出库',
    3: '已取消'
  }
  return map[status] || '未知'
}

async function loadPickings() {
  loading.value = true
  try {
    const res: any = await getPickingList()
    pickings.value = res.data || []
  } catch {
    ElMessage.error('获取领料单列表失败')
  } finally {
    loading.value = false
  }
}

async function loadWorkOrders() {
  try {
    const res: any = await getWorkOrderList()
    workOrders.value = res.data || []
  } catch {
    ElMessage.error('获取工单列表失败')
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

function openDialog(row?: PickingItem) {
  if (row) {
    isEdit.value = true
    currentId.value = row.id
    form.picking_no = row.picking_no
    form.work_order_no = row.work_order_no
    form.warehouse_id = row.warehouse_id
    form.warehouse_name = row.warehouse_name
    form.picking_date = row.picking_date
    form.total_quantity = row.total_quantity || 0
    form.total_amount = row.total_amount || 0
    form.operator_name = row.operator_name || ''
    form.remark = row.remark || ''
    form.items = row.items ? [...row.items] : []
  } else {
    isEdit.value = false
    currentId.value = 0
  }
  dialogVisible.value = true
}

function resetForm() {
  form.picking_no = ''
  form.work_order_no = ''
  form.warehouse_id = null as unknown as number
  form.warehouse_name = ''
  form.picking_date = ''
  form.total_quantity = 0
  form.total_amount = 0
  form.operator_name = ''
  form.remark = ''
  form.items = []
  isEdit.value = false
  currentId.value = 0
  formRef.value?.resetFields()
}

function onWorkOrderChange() {
}

function onWarehouseChange() {
  const warehouse = warehouses.value.find(w => w.id === form.warehouse_id)
  if (warehouse) {
    form.warehouse_name = warehouse.warehouse_name
  }
}

function onMaterialChange(row: any) {
  const material = materials.value.find(m => m.id === row.material_id)
  if (material) {
    row.material_name = material.material_name
    row.specification = material.specification || ''
    row.unit = material.unit || ''
    row.unit_price = material.unit_price || 0
    calculateAmount(row)
  }
}

function onLocationChange(row: any) {
  const location = locations.value.find(l => l.id === row.location_id)
  if (location) {
    row.location_name = location.location_name
  }
}

function calculateAmount(row: any) {
  row.amount = (row.actual_quantity || 0) * (row.unit_price || 0)
}

function addItem() {
  form.items.push({
    material_id: null,
    material_name: '',
    specification: '',
    unit: '',
    required_quantity: 0,
    actual_quantity: 0,
    unit_price: 0,
    amount: 0,
    batch_no: '',
    location_id: null,
    location_name: ''
  })
}

function removeItem(index: number) {
  form.items.splice(index, 1)
}

function calculateTotals() {
  form.total_quantity = form.items.reduce((sum, item) => sum + (item.actual_quantity || 0), 0)
  form.total_amount = form.items.reduce((sum, item) => sum + (item.amount || 0), 0)
}

async function handleSubmit() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  calculateTotals()
  submitLoading.value = true
  try {
    if (isEdit.value) {
      await updatePicking(currentId.value, form, form.items)
      ElMessage.success('更新成功')
    } else {
      await createPicking({ ...form, status: 1 }, form.items)
      ElMessage.success('创建成功')
    }
    dialogVisible.value = false
    loadPickings()
  } catch {
  } finally {
    submitLoading.value = false
  }
}

async function viewDetail(row: PickingItem) {
  try {
    const res: any = await getPickingById(row.id)
    currentPicking.value = row
    currentPickingItems.value = res.data?.items || []
    detailVisible.value = true
  } catch {
    ElMessage.error('获取详情失败')
  }
}

async function updateStatus(id: number, status: number) {
  try {
    await ElMessageBox.confirm('确认审核该领料单？', '提示', { type: 'warning' })
    await updatePickingStatus(id, status)
    ElMessage.success('审核成功')
    loadPickings()
  } catch {
  }
}

async function handleDelete(row: PickingItem) {
  try {
    await ElMessageBox.confirm(`确认删除领料单「${row.picking_no}」？`, '提示', { type: 'warning' })
    await deletePicking(row.id)
    ElMessage.success('删除成功')
    loadPickings()
  } catch {
  }
}

onMounted(() => {
  loadPickings()
  loadWorkOrders()
  loadMaterials()
  loadWarehouses()
  loadLocations()
})
</script>

<style scoped>
.picking-container {
  padding: 20px;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
</style>
