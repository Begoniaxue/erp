<template>
  <div class="transfer-container">
    <div class="toolbar">
      <el-input
        v-model="searchKey"
        placeholder="搜索调拨单号"
        clearable
        style="width: 240px"
        :prefix-icon="Search"
        @clear="loadTransferList"
        @keyup.enter="loadTransferList"
      />
      <el-button type="primary" :icon="Plus" @click="openDialog()">新增调拨</el-button>
    </div>

    <el-table :data="filteredList" border stripe row-key="id" v-loading="loading">
      <el-table-column prop="transfer_no" label="调拨单号" width="160" />
      <el-table-column prop="out_warehouse_name" label="调出仓库" width="140" />
      <el-table-column prop="in_warehouse_name" label="调入仓库" width="140" />
      <el-table-column prop="transfer_date" label="调拨日期" width="120" />
      <el-table-column prop="total_quantity" label="总数量" width="100" align="right" />
      <el-table-column prop="status" label="状态" width="100" align="center">
        <template #default="{ row }">
          <el-tag :type="getStatusTagType(row.status)">{{ getStatusText(row.status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="320" align="center" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" :icon="View" @click="viewDetail(row)">详情</el-button>
          <el-button link type="primary" v-if="row.status === 1" @click="openDialog(row)">编辑</el-button>
          <el-button link type="success" v-if="row.status === 1" @click="handleAudit(row, 2)">调出</el-button>
          <el-button link type="success" v-if="row.status === 2" @click="handleAudit(row, 3)">调入</el-button>
          <el-button link type="danger" v-if="row.status === 1" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑调拨单' : '新增调拨单'"
      width="1000px"
      :close-on-click-modal="false"
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="调拨单号" prop="transfer_no">
              <el-input v-model="form.transfer_no" placeholder="请输入调拨单号" :disabled="isEdit" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="调拨日期" prop="transfer_date">
              <el-date-picker v-model="form.transfer_date" type="date" style="width: 100%" value-format="YYYY-MM-DD" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="调出仓库" prop="out_warehouse_id">
              <el-select v-model="form.out_warehouse_id" placeholder="请选择调出仓库" style="width: 100%">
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
            <el-form-item label="调入仓库" prop="in_warehouse_id">
              <el-select v-model="form.in_warehouse_id" placeholder="请选择调入仓库" style="width: 100%">
                <el-option
                  v-for="wh in warehouses"
                  :key="wh.id"
                  :label="wh.warehouse_name"
                  :value="wh.id"
                />
              </el-select>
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
            <el-table-column label="批次号" width="100">
              <template #default="{ row }">
                <el-input v-model="row.batch_no" placeholder="批次号" />
              </template>
            </el-table-column>
            <el-table-column label="出库位" width="110">
              <template #default="{ row }">
                <el-select v-model="row.out_location_id" placeholder="请选择" style="width: 100%">
                  <el-option
                    v-for="loc in locations"
                    :key="loc.id"
                    :label="loc.location_name"
                    :value="loc.id"
                  />
                </el-select>
              </template>
            </el-table-column>
            <el-table-column label="入库位" width="110">
              <template #default="{ row }">
                <el-select v-model="row.in_location_id" placeholder="请选择" style="width: 100%">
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

    <el-dialog v-model="detailVisible" title="调拨单详情" width="900px">
      <el-descriptions :column="2" border v-if="currentItem">
        <el-descriptions-item label="调拨单号">{{ currentItem.transfer_no }}</el-descriptions-item>
        <el-descriptions-item label="调拨日期">{{ currentItem.transfer_date }}</el-descriptions-item>
        <el-descriptions-item label="调出仓库">{{ currentItem.out_warehouse_name }}</el-descriptions-item>
        <el-descriptions-item label="调入仓库">{{ currentItem.in_warehouse_name }}</el-descriptions-item>
        <el-descriptions-item label="总数量">{{ currentItem.total_quantity }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusTagType(currentItem.status)">{{ getStatusText(currentItem.status) }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ currentItem.remark }}</el-descriptions-item>
      </el-descriptions>
      <el-table :data="currentItems" border size="small" style="margin-top: 20px">
        <el-table-column prop="material_name" label="物料名称" min-width="140" />
        <el-table-column prop="specification" label="规格" width="100" />
        <el-table-column prop="unit" label="单位" width="70" align="center" />
        <el-table-column prop="quantity" label="数量" width="100" align="right" />
        <el-table-column prop="unit_price" label="单价" width="100" align="right" />
        <el-table-column prop="amount" label="金额" width="100" align="right" />
        <el-table-column prop="batch_no" label="批次号" width="100" />
        <el-table-column prop="out_location_name" label="出库位" width="110" />
        <el-table-column prop="in_location_name" label="入库位" width="110" />
      </el-table>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { Search, Plus, View } from '@element-plus/icons-vue'
import {
  getTransferList,
  getTransferById,
  createTransfer,
  updateTransfer,
  updateTransferStatus,
  deleteTransfer
} from '@/api/transfer'
import {
  getWarehouseList,
  getWarehouseLocationList,
  getMaterialList
} from '@/api/inventory'

interface TransferItem {
  id: number
  transfer_no: string
  out_warehouse_id: number
  out_warehouse_name: string
  in_warehouse_id: number
  in_warehouse_name: string
  transfer_date: string
  total_quantity: number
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

const list = ref<TransferItem[]>([])
const warehouses = ref<any[]>([])
const locations = ref<any[]>([])
const materials = ref<any[]>([])
const currentItem = ref<any>(null)
const currentItems = ref<any[]>([])

const formRef = ref<FormInstance>()

const form = reactive({
  transfer_no: '',
  out_warehouse_id: null as unknown as number,
  in_warehouse_id: null as unknown as number,
  transfer_date: '',
  remark: '',
  items: [] as any[]
})

const rules: FormRules = {
  transfer_no: [{ required: true, message: '请输入调拨单号', trigger: 'blur' }],
  out_warehouse_id: [{ required: true, message: '请选择调出仓库', trigger: 'change' }],
  in_warehouse_id: [{ required: true, message: '请选择调入仓库', trigger: 'change' }],
  transfer_date: [{ required: true, message: '请选择调拨日期', trigger: 'change' }]
}

const filteredList = computed(() => {
  if (!searchKey.value) return list.value
  return list.value.filter(o => o.transfer_no.includes(searchKey.value))
})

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
    1: '待审核',
    2: '已调出',
    3: '已调入',
    4: '已取消'
  }
  return map[status] || '未知'
}

async function loadTransferList() {
  loading.value = true
  try {
    const res: any = await getTransferList()
    list.value = res.data || []
  } catch {
    ElMessage.error('获取调拨列表失败')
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

function openDialog(row?: TransferItem) {
  if (row) {
    isEdit.value = true
    currentId.value = row.id
    form.transfer_no = row.transfer_no
    form.out_warehouse_id = row.out_warehouse_id
    form.in_warehouse_id = row.in_warehouse_id
    form.transfer_date = row.transfer_date
    form.remark = row.remark
    form.items = row.items ? [...row.items] : []
  } else {
    isEdit.value = false
    currentId.value = 0
  }
  dialogVisible.value = true
}

function resetForm() {
  form.transfer_no = ''
  form.out_warehouse_id = null as unknown as number
  form.in_warehouse_id = null as unknown as number
  form.transfer_date = ''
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
    out_location_id: null,
    in_location_id: null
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
    const data = { ...form, total_quantity: totalQuantity, status: 1 }

    if (isEdit.value) {
      await updateTransfer(currentId.value, data, form.items)
      ElMessage.success('更新成功')
    } else {
      await createTransfer(data, form.items)
      ElMessage.success('创建成功')
    }
    dialogVisible.value = false
    loadTransferList()
  } catch {
  } finally {
    submitLoading.value = false
  }
}

async function viewDetail(row: TransferItem) {
  try {
    const res: any = await getTransferById(row.id)
    currentItem.value = row
    currentItems.value = res.data?.items || []
    detailVisible.value = true
  } catch {
    ElMessage.error('获取详情失败')
  }
}

async function handleAudit(row: TransferItem, status: number) {
  const actionText = status === 2 ? '调出' : '调入'
  try {
    await ElMessageBox.confirm(`确认${actionText}调拨单「${row.transfer_no}」？`, '提示', { type: 'warning' })
    await updateTransferStatus(row.id, status)
    ElMessage.success(`${actionText}成功`)
    loadTransferList()
  } catch {
  }
}

async function handleDelete(row: TransferItem) {
  try {
    await ElMessageBox.confirm(`确认删除调拨单「${row.transfer_no}」？`, '提示', { type: 'warning' })
    await deleteTransfer(row.id)
    ElMessage.success('删除成功')
    loadTransferList()
  } catch {
  }
}

onMounted(() => {
  loadTransferList()
  loadWarehouses()
  loadLocations()
  loadMaterials()
})
</script>

<style scoped>
.transfer-container {
  padding: 20px;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
</style>
