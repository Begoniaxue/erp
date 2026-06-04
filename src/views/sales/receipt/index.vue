<template>
  <div class="receipt-container">
    <div class="toolbar">
      <el-input
        v-model="searchKey"
        placeholder="搜索收款单号/客户"
        clearable
        style="width: 240px"
        :prefix-icon="Search"
        @clear="loadReceipts"
        @keyup.enter="loadReceipts"
      />
      <el-button type="primary" :icon="Plus" @click="openDialog()">新增收款单</el-button>
    </div>

    <el-table :data="filteredReceipts" border stripe row-key="id" v-loading="loading">
      <el-table-column prop="receipt_no" label="收款单号" width="160" />
      <el-table-column prop="customer_name" label="客户" width="180" />
      <el-table-column prop="receipt_date" label="收款日期" width="120" />
      <el-table-column prop="receipt_amount" label="收款金额" width="120" align="right">
        <template #default="{ row }">¥{{ row.receipt_amount }}</template>
      </el-table-column>
      <el-table-column prop="payment_method" label="收款方式" width="120" />
      <el-table-column prop="order_no" label="关联订单号" width="160" />
      <el-table-column label="操作" width="180" align="center" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" :icon="View" @click="viewDetail(row)">详情</el-button>
          <el-button link type="danger" :icon="Delete" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog
      v-model="dialogVisible"
      title="新增收款单"
      width="600px"
      :close-on-click-modal="false"
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="收款单号" prop="receipt_no">
          <el-input v-model="form.receipt_no" placeholder="请输入收款单号" />
        </el-form-item>
        <el-form-item label="客户" prop="customer_id">
          <el-select v-model="form.customer_id" placeholder="请选择客户" style="width: 100%">
            <el-option
              v-for="customer in customers"
              :key="customer.id"
              :label="customer.customer_name"
              :value="customer.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="收款日期" prop="receipt_date">
          <el-date-picker v-model="form.receipt_date" type="date" style="width: 100%" value-format="YYYY-MM-DD" />
        </el-form-item>
        <el-form-item label="收款金额" prop="receipt_amount">
          <el-input-number v-model="form.receipt_amount" :min="0" :precision="2" controls-position="right" style="width: 100%" />
        </el-form-item>
        <el-form-item label="收款方式" prop="payment_method">
          <el-select v-model="form.payment_method" placeholder="请选择收款方式" style="width: 100%">
            <el-option label="现金" value="现金" />
            <el-option label="银行转账" value="银行转账" />
            <el-option label="微信支付" value="微信支付" />
            <el-option label="支付宝" value="支付宝" />
            <el-option label="支票" value="支票" />
          </el-select>
        </el-form-item>
        <el-form-item label="关联订单" prop="order_id">
          <el-select v-model="form.order_id" placeholder="请选择订单" clearable style="width: 100%">
            <el-option
              v-for="order in orders"
              :key="order.id"
              :label="order.order_no"
              :value="order.id"
            />
          </el-select>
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

    <el-dialog v-model="detailVisible" title="收款单详情" width="600px">
      <el-descriptions :column="2" border v-if="currentReceipt">
        <el-descriptions-item label="收款单号">{{ currentReceipt.receipt_no }}</el-descriptions-item>
        <el-descriptions-item label="客户">{{ currentReceipt.customer_name }}</el-descriptions-item>
        <el-descriptions-item label="收款日期">{{ currentReceipt.receipt_date }}</el-descriptions-item>
        <el-descriptions-item label="收款金额">¥{{ currentReceipt.receipt_amount }}</el-descriptions-item>
        <el-descriptions-item label="收款方式">{{ currentReceipt.payment_method }}</el-descriptions-item>
        <el-descriptions-item label="关联订单号">{{ currentReceipt.order_no }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ currentReceipt.remark }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { Search, Plus, View, Delete } from '@element-plus/icons-vue'
import {
  getReceiptList,
  createReceipt,
  deleteReceipt,
  getCustomerList,
  getSalesOrderList
} from '@/api/sales'

interface ReceiptItem {
  id: number
  receipt_no: string
  customer_id: number
  customer_name: string
  receipt_date: string
  receipt_amount: number
  payment_method: string
  order_id: number
  order_no: string
  remark: string
}

const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const detailVisible = ref(false)
const searchKey = ref('')
const currentId = ref(0)

const receipts = ref<ReceiptItem[]>([])
const customers = ref<any[]>([])
const orders = ref<any[]>([])
const currentReceipt = ref<any>(null)

const formRef = ref<FormInstance>()

const form = reactive({
  receipt_no: '',
  customer_id: null as unknown as number,
  receipt_date: '',
  receipt_amount: 0,
  payment_method: '',
  order_id: null as unknown as number,
  remark: '',
})

const rules: FormRules = {
  receipt_no: [{ required: true, message: '请输入收款单号', trigger: 'blur' }],
  customer_id: [{ required: true, message: '请选择客户', trigger: 'change' }],
  receipt_date: [{ required: true, message: '请选择收款日期', trigger: 'change' }],
  receipt_amount: [{ required: true, message: '请输入收款金额', trigger: 'blur' }],
  payment_method: [{ required: true, message: '请选择收款方式', trigger: 'change' }],
}

const filteredReceipts = computed(() => {
  if (!searchKey.value) return receipts.value
  return receipts.value.filter(r => 
    r.receipt_no.includes(searchKey.value) || r.customer_name.includes(searchKey.value)
  )
})

async function loadReceipts() {
  loading.value = true
  try {
    const res: any = await getReceiptList()
    receipts.value = res.data || []
  } catch {
    ElMessage.error('获取收款单列表失败')
  } finally {
    loading.value = false
  }
}

async function loadCustomers() {
  try {
    const res: any = await getCustomerList()
    customers.value = res.data || []
  } catch {
    ElMessage.error('获取客户列表失败')
  }
}

async function loadOrders() {
  try {
    const res: any = await getSalesOrderList()
    orders.value = res.data || []
  } catch {
    ElMessage.error('获取订单列表失败')
  }
}

function openDialog() {
  dialogVisible.value = true
}

function resetForm() {
  form.receipt_no = ''
  form.customer_id = null as unknown as number
  form.receipt_date = ''
  form.receipt_amount = 0
  form.payment_method = ''
  form.order_id = null as unknown as number
  form.remark = ''
  formRef.value?.resetFields()
}

async function handleSubmit() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  submitLoading.value = true
  try {
    await createReceipt({ ...form })
    ElMessage.success('创建成功')
    dialogVisible.value = false
    loadReceipts()
  } catch {
  } finally {
    submitLoading.value = false
  }
}

async function viewDetail(row: ReceiptItem) {
  currentReceipt.value = row
  detailVisible.value = true
}

async function handleDelete(row: ReceiptItem) {
  try {
    await ElMessageBox.confirm(`确认删除收款单「${row.receipt_no}」？`, '提示', { type: 'warning' })
    await deleteReceipt(row.id)
    ElMessage.success('删除成功')
    loadReceipts()
  } catch {
  }
}

onMounted(() => {
  loadReceipts()
  loadCustomers()
  loadOrders()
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
