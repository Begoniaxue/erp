<template>
  <div class="plan-container">
    <div class="toolbar">
      <el-input
        v-model="searchKey"
        placeholder="搜索计划编号/计划名称"
        clearable
        style="width: 240px"
        :prefix-icon="Search"
        @clear="loadPlans"
        @keyup.enter="loadPlans"
      />
      <el-button type="primary" :icon="Plus" @click="openDialog()">新增计划</el-button>
    </div>

    <el-table :data="filteredPlans" border stripe row-key="id" v-loading="loading">
      <el-table-column prop="plan_no" label="计划编号" width="160" />
      <el-table-column prop="plan_name" label="计划名称" min-width="180" />
      <el-table-column label="计划类型" width="140" align="center">
        <template #default="{ row }">
          <el-tag :type="getPlanTypeTagType(row.plan_type)">{{ getPlanTypeText(row.plan_type) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="start_date" label="开始日期" width="120" />
      <el-table-column prop="end_date" label="结束日期" width="120" />
      <el-table-column prop="total_quantity" label="计划总数" width="120" align="right" />
      <el-table-column prop="status" label="状态" width="120" align="center">
        <template #default="{ row }">
          <el-tag :type="getStatusTagType(row.status)">{{ getStatusText(row.status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="320" align="center" fixed="right">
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
      :title="isEdit ? '编辑生产计划' : '新增生产计划'"
      width="900px"
      :close-on-click-modal="false"
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="计划编号" prop="plan_no">
              <el-input v-model="form.plan_no" placeholder="请输入计划编号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="计划名称" prop="plan_name">
              <el-input v-model="form.plan_name" placeholder="请输入计划名称" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="计划类型" prop="plan_type">
              <el-select v-model="form.plan_type" placeholder="请选择计划类型" style="width: 100%">
                <el-option label="MPS主生产计划" :value="1" />
                <el-option label="MRP物料需求" :value="2" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="计划总数" prop="total_quantity">
              <el-input-number v-model="form.total_quantity" :min="1" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="开始日期" prop="start_date">
              <el-date-picker v-model="form.start_date" type="date" style="width: 100%" value-format="YYYY-MM-DD" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="结束日期" prop="end_date">
              <el-date-picker v-model="form.end_date" type="date" style="width: 100%" value-format="YYYY-MM-DD" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="产品明细">
          <el-table :data="form.items" border size="small">
            <el-table-column label="产品名称" min-width="140">
              <template #default="{ row }">
                <el-select v-model="row.product_id" placeholder="请选择产品" style="width: 100%" @change="onProductChange(row)">
                  <el-option
                    v-for="product in products"
                    :key="product.id"
                    :label="product.product_name"
                    :value="product.id"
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
            <el-table-column label="计划数量" width="100" align="right">
              <template #default="{ row }">
                <el-input-number v-model="row.plan_quantity" :min="1" style="width: 100%" />
              </template>
            </el-table-column>
            <el-table-column label="开始日期" width="120">
              <template #default="{ row }">
                <el-date-picker v-model="row.start_date" type="date" style="width: 100%" value-format="YYYY-MM-DD" />
              </template>
            </el-table-column>
            <el-table-column label="结束日期" width="120">
              <template #default="{ row }">
                <el-date-picker v-model="row.end_date" type="date" style="width: 100%" value-format="YYYY-MM-DD" />
              </template>
            </el-table-column>
            <el-table-column label="优先级" width="80" align="center">
              <template #default="{ row }">
                <el-select v-model="row.priority" placeholder="优先级" style="width: 100%">
                  <el-option label="高" :value="1" />
                  <el-option label="中" :value="2" />
                  <el-option label="低" :value="3" />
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
            <el-icon><Plus /></el-icon> 添加产品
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

    <el-dialog v-model="detailVisible" title="计划详情" width="800px">
      <el-descriptions :column="2" border v-if="currentPlan">
        <el-descriptions-item label="计划编号">{{ currentPlan.plan_no }}</el-descriptions-item>
        <el-descriptions-item label="计划名称">{{ currentPlan.plan_name }}</el-descriptions-item>
        <el-descriptions-item label="计划类型">
          <el-tag :type="getPlanTypeTagType(currentPlan.plan_type)">{{ getPlanTypeText(currentPlan.plan_type) }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="计划总数">{{ currentPlan.total_quantity }}</el-descriptions-item>
        <el-descriptions-item label="开始日期">{{ currentPlan.start_date }}</el-descriptions-item>
        <el-descriptions-item label="结束日期">{{ currentPlan.end_date }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusTagType(currentPlan.status)">{{ getStatusText(currentPlan.status) }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="备注">{{ currentPlan.remark }}</el-descriptions-item>
      </el-descriptions>
      <el-table :data="currentPlanItems" border size="small" style="margin-top: 20px">
        <el-table-column prop="product_name" label="产品名称" />
        <el-table-column prop="specification" label="规格" width="100" />
        <el-table-column prop="unit" label="单位" width="70" align="center" />
        <el-table-column prop="plan_quantity" label="计划数量" width="100" align="right" />
        <el-table-column prop="start_date" label="开始日期" width="120" />
        <el-table-column prop="end_date" label="结束日期" width="120" />
        <el-table-column label="优先级" width="80" align="center">
          <template #default="{ row }">{{ getPriorityText(row.priority) }}</template>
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
  getProductionPlanList,
  getProductionPlanById,
  createProductionPlan,
  updateProductionPlan,
  updateProductionPlanStatus,
  deleteProductionPlan
} from '@/api/manufacturing'
import { getProductList } from '@/api/purchase'

interface PlanItem {
  id: number
  plan_no: string
  plan_name: string
  plan_type: number
  start_date: string
  end_date: string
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

const plans = ref<PlanItem[]>([])
const products = ref<any[]>([])
const currentPlan = ref<any>(null)
const currentPlanItems = ref<any[]>([])

const formRef = ref<FormInstance>()

const form = reactive({
  plan_no: '',
  plan_name: '',
  plan_type: null as unknown as number,
  start_date: '',
  end_date: '',
  total_quantity: 1,
  remark: '',
  items: [] as any[]
})

const rules: FormRules = {
  plan_no: [{ required: true, message: '请输入计划编号', trigger: 'blur' }],
  plan_name: [{ required: true, message: '请输入计划名称', trigger: 'blur' }],
  plan_type: [{ required: true, message: '请选择计划类型', trigger: 'change' }],
  start_date: [{ required: true, message: '请选择开始日期', trigger: 'change' }],
  end_date: [{ required: true, message: '请选择结束日期', trigger: 'change' }],
  total_quantity: [{ required: true, message: '请输入计划总数', trigger: 'blur' }]
}

const filteredPlans = computed(() => {
  if (!searchKey.value) return plans.value
  return plans.value.filter(o =>
    o.plan_no.includes(searchKey.value) || o.plan_name.includes(searchKey.value)
  )
})

function getPlanTypeText(type: number): string {
  const map: Record<number, string> = {
    1: 'MPS主生产计划',
    2: 'MRP物料需求'
  }
  return map[type] || '未知'
}

type TagType = 'primary' | 'success' | 'warning' | 'info' | 'danger'

function getPlanTypeTagType(type: number): TagType {
  const map: Record<number, TagType> = {
    1: 'primary',
    2: 'success'
  }
  return map[type] || 'info'
}

function getStatusTagType(status: number): TagType {
  const map: Record<number, TagType> = {
    1: 'warning',
    2: 'primary',
    3: 'info',
    4: 'success',
    5: 'danger'
  }
  return map[status] || 'info'
}

function getStatusText(status: number): string {
  const map: Record<number, string> = {
    1: '未审核',
    2: '已审核',
    3: '执行中',
    4: '已完成',
    5: '已关闭'
  }
  return map[status] || '未知'
}

function getPriorityText(priority: number): string {
  const map: Record<number, string> = {
    1: '高',
    2: '中',
    3: '低'
  }
  return map[priority] || '未知'
}

async function loadPlans() {
  loading.value = true
  try {
    const res: any = await getProductionPlanList()
    plans.value = res.data || []
  } catch {
    ElMessage.error('获取计划列表失败')
  } finally {
    loading.value = false
  }
}

async function loadProducts() {
  try {
    const res: any = await getProductList()
    products.value = res.data || []
  } catch {
    ElMessage.error('获取产品列表失败')
  }
}

function openDialog(row?: PlanItem) {
  if (row) {
    isEdit.value = true
    currentId.value = row.id
    form.plan_no = row.plan_no
    form.plan_name = row.plan_name
    form.plan_type = row.plan_type
    form.start_date = row.start_date
    form.end_date = row.end_date
    form.total_quantity = row.total_quantity
    form.remark = row.remark || ''
    form.items = row.items ? [...row.items] : []
  } else {
    isEdit.value = false
    currentId.value = 0
  }
  dialogVisible.value = true
}

function resetForm() {
  form.plan_no = ''
  form.plan_name = ''
  form.plan_type = null as unknown as number
  form.start_date = ''
  form.end_date = ''
  form.total_quantity = 1
  form.remark = ''
  form.items = []
  isEdit.value = false
  currentId.value = 0
  formRef.value?.resetFields()
}

function onProductChange(row: any) {
  const product = products.value.find(p => p.id === row.product_id)
  if (product) {
    row.product_name = product.product_name
    row.specification = product.specification || ''
    row.unit = product.unit || ''
  }
}

function addItem() {
  form.items.push({
    product_id: null,
    product_name: '',
    specification: '',
    unit: '',
    plan_quantity: 1,
    start_date: '',
    end_date: '',
    priority: 2
  })
}

function removeItem(index: number) {
  form.items.splice(index, 1)
}

async function handleSubmit() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  submitLoading.value = true
  try {
    if (isEdit.value) {
      await updateProductionPlan(currentId.value, form, form.items)
      ElMessage.success('更新成功')
    } else {
      await createProductionPlan({ ...form, status: 1 }, form.items)
      ElMessage.success('创建成功')
    }
    dialogVisible.value = false
    loadPlans()
  } catch {
  } finally {
    submitLoading.value = false
  }
}

async function viewDetail(row: PlanItem) {
  try {
    const res: any = await getProductionPlanById(row.id)
    currentPlan.value = row
    currentPlanItems.value = res.data?.items || []
    detailVisible.value = true
  } catch {
    ElMessage.error('获取详情失败')
  }
}

async function updateStatus(id: number, status: number) {
  try {
    await ElMessageBox.confirm('确认审核该计划？', '提示', { type: 'warning' })
    await updateProductionPlanStatus(id, status)
    ElMessage.success('审核成功')
    loadPlans()
  } catch {
  }
}

async function handleDelete(row: PlanItem) {
  try {
    await ElMessageBox.confirm(`确认删除计划「${row.plan_no}」？`, '提示', { type: 'warning' })
    await deleteProductionPlan(row.id)
    ElMessage.success('删除成功')
    loadPlans()
  } catch {
  }
}

onMounted(() => {
  loadPlans()
  loadProducts()
})
</script>

<style scoped>
.plan-container {
  padding: 20px;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
</style>
