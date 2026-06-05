<template>
  <div class="adjustment-container">
    <div class="toolbar">
      <el-input
        v-model="searchKey"
        placeholder="搜索调整单号"
        clearable
        style="width: 240px"
        :prefix-icon="Search"
        @clear="loadAdjustmentList"
        @keyup.enter="loadAdjustmentList"
      />
      <el-button type="primary" :icon="Plus" @click="openDialog()">新增调整</el-button>
    </div>

    <el-table :data="filteredList" border stripe row-key="id" v-loading="loading">
      <el-table-column prop="adjustment_no" label="调整单号" width="160" />
      <el-table-column prop="warehouse_name" label="仓库" width="140" />
      <el-table-column prop="adjustment_type" label="调整类型" width="100">
        <template #default="{ row }">{{ getAdjustmentTypeText(row.adjustment_type) }}</template>
      </el-table-column>
      <el-table-column prop="adjustment_date" label="调整日期" width="120" />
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
      :title="isEdit ? '编辑调整单' : '新增调整单'"
      width="1000px"
      :close-on-click-modal="false"
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="调整单号" prop="adjustment_no">
              <el-input v-model="form.adjustment_no" placeholder="请输入调整单号" :disabled="isEdit" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="调整类型" prop="adjustment_type">
              <el-select v-model="form.adjustment_type" placeholder="请选择调整类型" style="width: 100%">
                <el-option label="盘盈" :value="1" />
                <el-option label="盘亏" :value="2" />
                <el-option label="其他" :value="3" />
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
            <el-form-item label="调整日期" prop="adjustment_date">
              <el-date-picker v-model="form.adjustment_date" type="date" style="width: 100%" value-format="YYYY-MM-DD" />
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
            <el-table-column label="调整前数量" width="110" align="right">
              <template #default="{ row }">
                <el-input-number v-model="row.before_quantity" :min="0" style="width: 100%" />
              </template>
            </el-table-column>
            <el-table-column label="调整数量" width="100" align="right">
              <template #default="{ row }">
                <el-input-number v-model="row.adjust_quantity" style="width: 100%" @change="calculateAfter(row)" />
              </template>
            </el-table-column>
            <el-table-column label="调整后数量" width="110" align="right">
              <template #default="{ row }">{{ row.after_quantity }}</template>
            </el-table-column>
            <el-table-column label="单价" width="100" align="right">
              <template #default="{ row }">
                <el-input-number v-model="row.unit_price" :min="0" :precision="2" style="width: 100%" @change="calculateAmount(row)" />
              </template>
            </el-table-column>
            <el-table-column label="调整金额" width="110" align="right">
              <template #default="{ row }">¥{{ row.adjust_amount }}</template>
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

    <el-dialog v-model="detailVisible" title="调整单详情" width="900px">
      <el-descriptions :column="2" border v-if="currentItem">
        <el-descriptions-item label="调整单号">{{ currentItem.adjustment_no }}</el-descriptions-item>
        <el-descriptions-item label="调整类型">{{ getAdjustmentTypeText(currentItem.adjustment_type) }}</el-descriptions-item>
        <el-descriptions-item label="仓库">{{ currentItem.warehouse_name }}</el-descriptions-item>
        <el-descriptions-item label="调整日期">{{ currentItem.adjustment_date }}</el-descriptions-item>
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
        <el-table-column prop="before_quantity" label="调整前数量" width="110" align="right" />
        <el-table-column prop="adjust_quantity" label="调整数量" width="100" align="right" />
        <el-table-column prop="after_quantity" label="调整后数量" width="110" align="right" />
        <el-table-column prop="unit_price" label="单价" width="100" align="right" />
        <el-table-column prop="adjust_amount" label="调整金额" width="110" align="right" />
      </el-table>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { Search, Plus, View } from '@element-plus/icons-vue'
import {
  getAdjustmentList,
  getAdjustmentById,
  createAdjustment,
  updateAdjustment,
  auditAdjustment,
  deleteAdjustment
} from '@/api/adjustment'
import {
  getWarehouseList,
  getMaterialList
} from '@/api/inventory'

interface AdjustmentItem {
  id: number
  adjustment_no: string
  warehouse_id: number
  warehouse_name: string
  adjustment_type: number
  adjustment_date: string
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

const list = ref<AdjustmentItem[]>([])
const warehouses = ref<any[]>([])
const materials = ref<any[]>([])
const currentItem = ref<any>(null)
const currentItems = ref<any[]>([])

const formRef = ref<FormInstance>()

const form = reactive({
  adjustment_no: '',
  warehouse_id: null as unknown as number,
  adjustment_type: null as unknown as number,
  adjustment_date: '',
  remark: '',
  items: [] as any[]
})

const rules: FormRules = {
  adjustment_no: [{ required: true, message: '请输入调整单号', trigger: 'blur' }],
  warehouse_id: [{ required: true, message: '请选择仓库', trigger: 'change' }],
  adjustment_type: [{ required: true, message: '请选择调整类型', trigger: 'change' }],
  adjustment_date: [{ required: true, message: '请选择调整日期', trigger: 'change' }]
}

const filteredList = computed(() => {
  if (!searchKey.value) return list.value
  return list.value.filter(o => o.adjustment_no.includes(searchKey.value))
})

function getAdjustmentTypeText(type: number): string {
  const map: Record<number, string> = {
    1: '盘盈',
    2: '盘亏',
    3: '其他'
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

async function loadAdjustmentList() {
  loading.value = true
  try {
    const res: any = await getAdjustmentList()
    list.value = res.data || []
  } catch {
    ElMessage.error('获取调整列表失败')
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

function openDialog(row?: AdjustmentItem) {
  if (row) {
    isEdit.value = true
    currentId.value = row.id
    form.adjustment_no = row.adjustment_no
    form.warehouse_id = row.warehouse_id
    form.adjustment_type = row.adjustment_type
    form.adjustment_date = row.adjustment_date
    form.remark = row.remark
    form.items = row.items ? [...row.items] : []
  } else {
    isEdit.value = false
    currentId.value = 0
  }
  dialogVisible.value = true
}

function resetForm() {
  form.adjustment_no = ''
  form.warehouse_id = null as unknown as number
  form.adjustment_type = null as unknown as number
  form.adjustment_date = ''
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
    before_quantity: 0,
    adjust_quantity: 0,
    after_quantity: 0,
    unit_price: 0,
    adjust_amount: 0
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
    calculateAfter(row)
    calculateAmount(row)
  }
}

function calculateAfter(row: any) {
  row.after_quantity = Number(((row.before_quantity || 0) + (row.adjust_quantity || 0)).toFixed(2))
  calculateAmount(row)
}

function calculateAmount(row: any) {
  row.adjust_amount = Number(((row.adjust_quantity || 0) * (row.unit_price || 0)).toFixed(2))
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
    const totalQuantity = form.items.reduce((sum, item) => sum + Math.abs(item.adjust_quantity || 0), 0)
    const totalAmount = form.items.reduce((sum, item) => sum + Math.abs(item.adjust_amount || 0), 0)
    const data = { ...form, total_quantity: totalQuantity, total_amount: totalAmount, status: 1 }

    if (isEdit.value) {
      await updateAdjustment(currentId.value, data, form.items)
      ElMessage.success('更新成功')
    } else {
      await createAdjustment(data, form.items)
      ElMessage.success('创建成功')
    }
    dialogVisible.value = false
    loadAdjustmentList()
  } catch {
  } finally {
    submitLoading.value = false
  }
}

async function viewDetail(row: AdjustmentItem) {
  try {
    const res: any = await getAdjustmentById(row.id)
    currentItem.value = row
    currentItems.value = res.data?.items || []
    detailVisible.value = true
  } catch {
    ElMessage.error('获取详情失败')
  }
}

async function handleAudit(row: AdjustmentItem) {
  try {
    await ElMessageBox.confirm(`确认审核调整单「${row.adjustment_no}」？`, '提示', { type: 'warning' })
    await auditAdjustment(row.id)
    ElMessage.success('审核成功')
    loadAdjustmentList()
  } catch {
  }
}

async function handleDelete(row: AdjustmentItem) {
  try {
    await ElMessageBox.confirm(`确认删除调整单「${row.adjustment_no}」？`, '提示', { type: 'warning' })
    await deleteAdjustment(row.id)
    ElMessage.success('删除成功')
    loadAdjustmentList()
  } catch {
  }
}

onMounted(() => {
  loadAdjustmentList()
  loadWarehouses()
  loadMaterials()
})
</script>

<style scoped>
.adjustment-container {
  padding: 20px;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
</style>
