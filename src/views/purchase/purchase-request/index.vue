<template>
  <div class="purchase-request-container">
    <div class="toolbar">
      <el-input
        v-model="searchKey"
        placeholder="搜索申请单号/标题"
        clearable
        style="width: 240px"
        :prefix-icon="Search"
        @clear="loadRequests"
        @keyup.enter="loadRequests"
      />
      <el-button type="primary" :icon="Plus" @click="openDialog()">新增申请</el-button>
    </div>

    <el-table :data="filteredRequests" border stripe row-key="id" v-loading="loading">
      <el-table-column prop="request_no" label="申请单号" width="160" />
      <el-table-column prop="title" label="标题" min-width="180" />
      <el-table-column prop="supplier_name" label="供应商" width="140" />
      <el-table-column prop="request_date" label="申请日期" width="120" />
      <el-table-column prop="status" label="状态" width="120" align="center">
        <template #default="{ row }">
          <el-tag :type="getStatusTagType(row.status)">{{ getStatusText(row.status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="280" align="center" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" :icon="View" @click="viewDetail(row)">详情</el-button>
          <el-button link type="primary" :icon="Edit" v-if="row.status === 1" @click="openDialog(row)">编辑</el-button>
          <el-button link type="success" v-if="row.status === 1" @click="updateStatus(row.id, 2)">审核</el-button>
          <el-button link type="danger" v-if="row.status === 1" @click="updateStatus(row.id, 3)">拒绝</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑采购申请' : '新增采购申请'"
      width="800px"
      :close-on-click-modal="false"
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="申请单号" prop="request_no">
          <el-input v-model="form.request_no" placeholder="请输入申请单号" />
        </el-form-item>
        <el-form-item label="标题" prop="title">
          <el-input v-model="form.title" placeholder="请输入标题" />
        </el-form-item>
        <el-form-item label="供应商" prop="supplier_id">
          <el-select v-model="form.supplier_id" placeholder="请选择供应商" style="width: 100%">
            <el-option
              v-for="supplier in suppliers"
              :key="supplier.id"
              :label="supplier.supplier_name"
              :value="supplier.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="申请日期" prop="request_date">
          <el-date-picker v-model="form.request_date" type="date" style="width: 100%" value-format="YYYY-MM-DD" />
        </el-form-item>
        <el-form-item label="产品明细">
          <el-table :data="form.items" border size="small">
            <el-table-column prop="product_name" label="产品名称" />
            <el-table-column prop="specification" label="规格" width="100" />
            <el-table-column prop="unit" label="单位" width="70" align="center" />
            <el-table-column prop="quantity" label="数量" width="100" align="right" />
            <el-table-column prop="unit_price" label="单价" width="100" align="right" />
            <el-table-column prop="amount" label="金额" width="100" align="right" />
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

    <el-dialog v-model="detailVisible" title="采购申请详情" width="700px">
      <el-descriptions :column="2" border v-if="currentRequest">
        <el-descriptions-item label="申请单号">{{ currentRequest.request_no }}</el-descriptions-item>
        <el-descriptions-item label="供应商">{{ currentRequest.supplier_name }}</el-descriptions-item>
        <el-descriptions-item label="申请日期">{{ currentRequest.request_date }}</el-descriptions-item>
        <el-descriptions-item label="申请状态">
          <el-tag :type="getStatusTagType(currentRequest.status)">{{ getStatusText(currentRequest.status) }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ currentRequest.remark }}</el-descriptions-item>
      </el-descriptions>
      <el-table :data="currentRequestItems" border size="small" style="margin-top: 20px">
        <el-table-column prop="product_name" label="产品名称" />
        <el-table-column prop="specification" label="规格" width="100" />
        <el-table-column prop="unit" label="单位" width="70" align="center" />
        <el-table-column prop="quantity" label="数量" width="100" align="right" />
        <el-table-column prop="unit_price" label="单价" width="100" align="right" />
        <el-table-column prop="amount" label="金额" width="100" align="right" />
      </el-table>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { Search, Plus, View, Edit } from '@element-plus/icons-vue'
import { getSupplierList } from '@/api/purchase'

interface PurchaseRequestItem {
  id: number
  request_no: string
  title: string
  supplier_id: number
  supplier_name: string
  request_date: string
  status: number
  remark: string
  items?: any[]
}

const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const detailVisible = ref(false)
const isEdit = ref(false)
const searchKey = ref('')
const currentId = ref(0)

const requests = ref<PurchaseRequestItem[]>([
  {
    id: 1,
    request_no: 'PR202401001',
    title: '办公设备采购申请',
    supplier_id: 1,
    supplier_name: '科技有限公司',
    request_date: '2024-01-15',
    status: 1,
    remark: '急需采购办公设备',
    items: [
      { product_name: '笔记本电脑', specification: '14寸', unit: '台', quantity: 5, unit_price: 5000, amount: 25000 },
      { product_name: '显示器', specification: '27寸', unit: '台', quantity: 10, unit_price: 1500, amount: 15000 }
    ]
  },
  {
    id: 2,
    request_no: 'PR202401002',
    title: '原材料采购申请',
    supplier_id: 2,
    supplier_name: '材料供应商',
    request_date: '2024-01-16',
    status: 2,
    remark: '生产急需原材料',
    items: [
      { product_name: '钢材', specification: 'Q235', unit: '吨', quantity: 100, unit_price: 4000, amount: 400000 }
    ]
  },
  {
    id: 3,
    request_no: 'PR202401003',
    title: '办公用品采购',
    supplier_id: 3,
    supplier_name: '文具批发',
    request_date: '2024-01-17',
    status: 3,
    remark: '库存不足',
    items: [
      { product_name: '打印纸', specification: 'A4', unit: '箱', quantity: 50, unit_price: 200, amount: 10000 }
    ]
  }
])

const suppliers = ref<any[]>([])
const currentRequest = ref<any>(null)
const currentRequestItems = ref<any[]>([])

const formRef = ref<FormInstance>()

const form = reactive({
  request_no: '',
  title: '',
  supplier_id: null as unknown as number,
  request_date: '',
  remark: '',
  items: [] as any[]
})

const rules: FormRules = {
  request_no: [{ required: true, message: '请输入申请单号', trigger: 'blur' }],
  title: [{ required: true, message: '请输入标题', trigger: 'blur' }],
  supplier_id: [{ required: true, message: '请选择供应商', trigger: 'change' }],
  request_date: [{ required: true, message: '请选择申请日期', trigger: 'change' }],
}

const filteredRequests = computed(() => {
  if (!searchKey.value) return requests.value
  return requests.value.filter(r => 
    r.request_no.includes(searchKey.value) || r.title.includes(searchKey.value)
  )
})

function getStatusTagType(status: number): string {
  const map: Record<number, string> = {
    1: 'warning',
    2: 'success',
    3: 'danger',
  }
  return map[status] || 'info'
}

function getStatusText(status: number): string {
  const map: Record<number, string> = {
    1: '待审核',
    2: '已审核',
    3: '已拒绝',
  }
  return map[status] || '未知'
}

async function loadRequests() {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
  } finally {
    loading.value = false
  }
}

async function loadSuppliers() {
  try {
    const res: any = await getSupplierList()
    suppliers.value = res.data || []
  } catch {
    ElMessage.error('获取供应商列表失败')
  }
}

function openDialog(row?: PurchaseRequestItem) {
  isEdit.value = !!row
  if (row) {
    currentId.value = row.id
    form.request_no = row.request_no
    form.title = row.title
    form.supplier_id = row.supplier_id
    form.request_date = row.request_date
    form.remark = row.remark
    form.items = row.items ? [...row.items] : []
  } else {
    currentId.value = 0
  }
  dialogVisible.value = true
}

function resetForm() {
  form.request_no = ''
  form.title = ''
  form.supplier_id = null as unknown as number
  form.request_date = ''
  form.remark = ''
  form.items = []
  formRef.value?.resetFields()
}

function addItem() {
  form.items.push({
    product_name: '',
    specification: '',
    unit: '',
    quantity: 1,
    unit_price: 0,
    amount: 0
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
      const index = requests.value.findIndex(r => r.id === currentId.value)
      if (index > -1) {
        requests.value[index] = { ...requests.value[index], ...form }
      }
      ElMessage.success('修改成功')
    } else {
      requests.value.push({
        id: Date.now(),
        ...form,
        supplier_name: suppliers.value.find(s => s.id === form.supplier_id)?.supplier_name || '',
        status: 1
      })
      ElMessage.success('创建成功')
    }
    dialogVisible.value = false
  } catch {
  } finally {
    submitLoading.value = false
  }
}

function viewDetail(row: PurchaseRequestItem) {
  currentRequest.value = row
  currentRequestItems.value = row.items || []
  detailVisible.value = true
}

async function updateStatus(id: number, status: number) {
  try {
    const statusText = status === 2 ? '审核' : '拒绝'
    await ElMessageBox.confirm(`确认${statusText}该申请？`, '提示', { type: 'warning' })
    const index = requests.value.findIndex(r => r.id === id)
    if (index > -1) {
      requests.value[index].status = status
    }
    ElMessage.success('状态更新成功')
  } catch {
  }
}

onMounted(() => {
  loadRequests()
  loadSuppliers()
})
</script>

<style scoped>
.purchase-request-container {
  padding: 20px;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
</style>
