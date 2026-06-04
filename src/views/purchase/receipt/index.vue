<template>
  <div class="receipt-container">
    <div class="toolbar">
      <el-input
        v-model="searchKey"
        placeholder="搜索入库单号/关联订单号"
        clearable
        style="width: 240px"
        :prefix-icon="Search"
        @clear="loadReceipts"
        @keyup.enter="loadReceipts"
      />
      <el-button type="primary" :icon="Plus" @click="openDialog()">新增入库单</el-button>
    </div>

    <el-table :data="filteredReceipts" border stripe row-key="id" v-loading="loading">
      <el-table-column prop="receipt_no" label="入库单号" width="160" />
      <el-table-column prop="order_no" label="关联订单号" width="160" />
      <el-table-column prop="supplier_name" label="供应商" width="140" />
      <el-table-column prop="receipt_date" label="入库日期" width="120" />
      <el-table-column prop="quantity" label="入库数量" width="120" align="right" />
      <el-table-column prop="status" label="状态" width="120" align="center">
        <template #default="{ row }">
          <el-tag :type="getStatusTagType(row.status)">{{ getStatusText(row.status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="280" align="center" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" :icon="View" @click="viewDetail(row)">详情</el-button>
          <el-button link type="primary" :icon="Edit" v-if="row.status === 1" @click="openDialog(row)">编辑</el-button>
          <el-button link type="success" v-if="row.status === 1" @click="updateStatus(row.id, 2)">入库</el-button>
          <el-button link type="danger" v-if="row.status === 1" @click="updateStatus(row.id, 3)">取消</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑入库单' : '新增入库单'"
      width="800px"
      :close-on-click-modal="false"
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="120px">
        <el-form-item label="入库单号" prop="receipt_no">
          <el-input v-model="form.receipt_no" placeholder="请输入入库单号" />
        </el-form-item>
        <el-form-item label="关联订单号" prop="order_no">
          <el-select v-model="form.order_no" placeholder="请选择关联订单" style="width: 100%" filterable>
            <el-option
              v-for="order in orders"
              :key="order.id"
              :label="order.order_no"
              :value="order.order_no"
            />
          </el-select>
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
        <el-form-item label="入库日期" prop="receipt_date">
          <el-date-picker v-model="form.receipt_date" type="date" style="width: 100%" value-format="YYYY-MM-DD" />
        </el-form-item>
        <el-form-item label="产品明细">
          <el-table :data="form.items" border size="small">
            <el-table-column prop="product_name" label="产品名称" />
            <el-table-column prop="specification" label="规格" width="100" />
            <el-table-column prop="unit" label="单位" width="70" align="center" />
            <el-table-column prop="quantity" label="入库数量" width="100" align="right" />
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

    <el-dialog v-model="detailVisible" title="入库单详情" width="700px">
      <el-descriptions :column="2" border v-if="currentReceipt">
        <el-descriptions-item label="入库单号">{{ currentReceipt.receipt_no }}</el-descriptions-item>
        <el-descriptions-item label="关联订单号">{{ currentReceipt.order_no }}</el-descriptions-item>
        <el-descriptions-item label="供应商">{{ currentReceipt.supplier_name }}</el-descriptions-item>
        <el-descriptions-item label="入库日期">{{ currentReceipt.receipt_date }}</el-descriptions-item>
        <el-descriptions-item label="入库数量">{{ currentReceipt.quantity }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusTagType(currentReceipt.status)">{{ getStatusText(currentReceipt.status) }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ currentReceipt.remark }}</el-descriptions-item>
      </el-descriptions>
      <el-table :data="currentReceiptItems" border size="small" style="margin-top: 20px">
        <el-table-column prop="product_name" label="产品名称" />
        <el-table-column prop="specification" label="规格" width="100" />
        <el-table-column prop="unit" label="单位" width="70" align="center" />
        <el-table-column prop="quantity" label="入库数量" width="100" align="right" />
      </el-table>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { Search, Plus, View, Edit } from '@element-plus/icons-vue'
import { getSupplierList } from '@/api/purchase'

interface ReceiptItem {
  id: number
  receipt_no: string
  order_no: string
  supplier_id: number
  supplier_name: string
  receipt_date: string
  quantity: number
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

const receipts = ref<ReceiptItem[]>([
  {
    id: 1,
    receipt_no: 'RK202401001',
    order_no: 'PO202401001',
    supplier_id: 1,
    supplier_name: '科技有限公司',
    receipt_date: '2024-01-18',
    quantity: 15,
    status: 1,
    remark: '办公设备入库',
    items: [
      { product_name: '笔记本电脑', specification: '14寸', unit: '台', quantity: 5 },
      { product_name: '显示器', specification: '27寸', unit: '台', quantity: 10 }
    ]
  },
  {
    id: 2,
    receipt_no: 'RK202401002',
    order_no: 'PO202401002',
    supplier_id: 2,
    supplier_name: '材料供应商',
    receipt_date: '2024-01-19',
    quantity: 100,
    status: 2,
    remark: '原材料入库',
    items: [
      { product_name: '钢材', specification: 'Q235', unit: '吨', quantity: 100 }
    ]
  },
  {
    id: 3,
    receipt_no: 'RK202401003',
    order_no: 'PO202401003',
    supplier_id: 3,
    supplier_name: '文具批发',
    receipt_date: '2024-01-20',
    quantity: 50,
    status: 3,
    remark: '取消入库',
    items: [
      { product_name: '打印纸', specification: 'A4', unit: '箱', quantity: 50 }
    ]
  }
])

const suppliers = ref<any[]>([])
const orders = ref<any[]>([
  { id: 1, order_no: 'PO202401001' },
  { id: 2, order_no: 'PO202401002' },
  { id: 3, order_no: 'PO202401003' }
])
const currentReceipt = ref<any>(null)
const currentReceiptItems = ref<any[]>([])

const formRef = ref<FormInstance>()

const form = reactive({
  receipt_no: '',
  order_no: '',
  supplier_id: null as unknown as number,
  receipt_date: '',
  remark: '',
  items: [] as any[]
})

const rules: FormRules = {
  receipt_no: [{ required: true, message: '请输入入库单号', trigger: 'blur' }],
  order_no: [{ required: true, message: '请选择关联订单', trigger: 'change' }],
  supplier_id: [{ required: true, message: '请选择供应商', trigger: 'change' }],
  receipt_date: [{ required: true, message: '请选择入库日期', trigger: 'change' }],
}

const filteredReceipts = computed(() => {
  if (!searchKey.value) return receipts.value
  return receipts.value.filter(r => 
    r.receipt_no.includes(searchKey.value) || r.order_no.includes(searchKey.value)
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
    1: '待入库',
    2: '已入库',
    3: '已取消',
  }
  return map[status] || '未知'
}

async function loadReceipts() {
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

function openDialog(row?: ReceiptItem) {
  isEdit.value = !!row
  if (row) {
    currentId.value = row.id
    form.receipt_no = row.receipt_no
    form.order_no = row.order_no
    form.supplier_id = row.supplier_id
    form.receipt_date = row.receipt_date
    form.remark = row.remark
    form.items = row.items ? [...row.items] : []
  } else {
    currentId.value = 0
  }
  dialogVisible.value = true
}

function resetForm() {
  form.receipt_no = ''
  form.order_no = ''
  form.supplier_id = null as unknown as number
  form.receipt_date = ''
  form.remark = ''
  form.items = []
  formRef.value?.resetFields()
}

function addItem() {
  form.items.push({
    product_name: '',
    specification: '',
    unit: '',
    quantity: 1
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
    const totalQuantity = form.items.reduce((sum, item) => sum + (item.quantity || 0), 0)
    if (isEdit.value) {
      const index = receipts.value.findIndex(r => r.id === currentId.value)
      if (index > -1) {
        receipts.value[index] = { ...receipts.value[index], ...form, quantity: totalQuantity }
      }
      ElMessage.success('修改成功')
    } else {
      receipts.value.push({
        id: Date.now(),
        ...form,
        supplier_name: suppliers.value.find(s => s.id === form.supplier_id)?.supplier_name || '',
        quantity: totalQuantity,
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

function viewDetail(row: ReceiptItem) {
  currentReceipt.value = row
  currentReceiptItems.value = row.items || []
  detailVisible.value = true
}

async function updateStatus(id: number, status: number) {
  try {
    const statusText = status === 2 ? '确认入库' : '取消'
    await ElMessageBox.confirm(`确认${statusText}该入库单？`, '提示', { type: 'warning' })
    const index = receipts.value.findIndex(r => r.id === id)
    if (index > -1) {
      receipts.value[index].status = status
    }
    ElMessage.success('状态更新成功')
  } catch {
  }
}

onMounted(() => {
  loadReceipts()
  loadSuppliers()
})
</script>

<style scoped>
.receipt-container {
  padding: 20px;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
</style>
