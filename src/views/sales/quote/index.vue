<template>
  <div class="quote-container">
    <div class="toolbar">
      <el-input
        v-model="searchKey"
        placeholder="搜索报价单号/客户"
        clearable
        style="width: 240px"
        :prefix-icon="Search"
        @clear="loadQuotes"
        @keyup.enter="loadQuotes"
      />
      <el-button type="primary" :icon="Plus" @click="openDialog()">新增报价单</el-button>
    </div>

    <el-table :data="filteredQuotes" border stripe row-key="id" v-loading="loading">
      <el-table-column prop="quote_no" label="报价单号" width="160" />
      <el-table-column prop="customer_name" label="客户" width="180" />
      <el-table-column prop="quote_date" label="报价日期" width="120" />
      <el-table-column prop="valid_date" label="有效期" width="120" />
      <el-table-column prop="total_amount" label="总金额" width="120" align="right">
        <template #default="{ row }">¥{{ row.total_amount }}</template>
      </el-table-column>
      <el-table-column prop="status" label="状态" width="120" align="center">
        <template #default="{ row }">
          <el-tag :type="getStatusTagType(row.status)">{{ getStatusText(row.status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="280" align="center" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" :icon="View" @click="viewDetail(row)">详情</el-button>
          <el-button link type="success" v-if="row.status === 1" @click="updateStatus(row.id, 2)">确认</el-button>
          <el-button link type="danger" v-if="row.status === 1" @click="updateStatus(row.id, 3)">拒绝</el-button>
          <el-button link type="danger" v-if="row.status === 1" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog
      v-model="dialogVisible"
      title="新增报价单"
      width="800px"
      :close-on-click-modal="false"
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="报价单号" prop="quote_no">
          <el-input v-model="form.quote_no" placeholder="请输入报价单号" />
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
        <el-form-item label="报价日期" prop="quote_date">
          <el-date-picker v-model="form.quote_date" type="date" style="width: 100%" value-format="YYYY-MM-DD" />
        </el-form-item>
        <el-form-item label="有效期" prop="valid_date">
          <el-date-picker v-model="form.valid_date" type="date" style="width: 100%" value-format="YYYY-MM-DD" />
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

    <el-dialog v-model="detailVisible" title="报价单详情" width="700px">
      <el-descriptions :column="2" border v-if="currentQuote">
        <el-descriptions-item label="报价单号">{{ currentQuote.quote_no }}</el-descriptions-item>
        <el-descriptions-item label="客户">{{ currentQuote.customer_name }}</el-descriptions-item>
        <el-descriptions-item label="报价日期">{{ currentQuote.quote_date }}</el-descriptions-item>
        <el-descriptions-item label="有效期">{{ currentQuote.valid_date }}</el-descriptions-item>
        <el-descriptions-item label="总金额">¥{{ currentQuote.total_amount }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusTagType(currentQuote.status)">{{ getStatusText(currentQuote.status) }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ currentQuote.remark }}</el-descriptions-item>
      </el-descriptions>
      <el-table :data="currentQuoteItems" border size="small" style="margin-top: 20px">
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
import { Search, Plus, View } from '@element-plus/icons-vue'
import {
  getQuoteList,
  createQuote,
  updateQuoteStatus,
  deleteQuote,
  getCustomerList,
  getSalesProductList
} from '@/api/sales'

interface QuoteItem {
  id: number
  quote_no: string
  customer_id: number
  customer_name: string
  quote_date: string
  valid_date: string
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

const quotes = ref<QuoteItem[]>([])
const customers = ref<any[]>([])
const products = ref<any[]>([])
const currentQuote = ref<any>(null)
const currentQuoteItems = ref<any[]>([])

const formRef = ref<FormInstance>()

const form = reactive({
  quote_no: '',
  customer_id: null as unknown as number,
  quote_date: '',
  valid_date: '',
  remark: '',
  items: [] as any[]
})

const rules: FormRules = {
  quote_no: [{ required: true, message: '请输入报价单号', trigger: 'blur' }],
  customer_id: [{ required: true, message: '请选择客户', trigger: 'change' }],
  quote_date: [{ required: true, message: '请选择报价日期', trigger: 'change' }],
  valid_date: [{ required: true, message: '请选择有效期', trigger: 'change' }],
}

const filteredQuotes = computed(() => {
  if (!searchKey.value) return quotes.value
  return quotes.value.filter(q => 
    q.quote_no.includes(searchKey.value) || q.customer_name.includes(searchKey.value)
  )
})

function getStatusTagType(status: number): any {
  const map: Record<number, any> = {
    1: 'warning',
    2: 'success',
    3: 'danger',
  }
  return map[status] || 'info'
}

function getStatusText(status: number): string {
  const map: Record<number, string> = {
    1: '待审核',
    2: '已确认',
    3: '已拒绝',
  }
  return map[status] || '未知'
}

async function loadQuotes() {
  loading.value = true
  try {
    const res: any = await getQuoteList()
    quotes.value = res.data || []
  } catch {
    ElMessage.error('获取报价单列表失败')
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

async function loadProducts() {
  try {
    const res: any = await getSalesProductList()
    products.value = res.data || []
  } catch {
    ElMessage.error('获取产品列表失败')
  }
}

function openDialog() {
  dialogVisible.value = true
}

function resetForm() {
  form.quote_no = ''
  form.customer_id = null as unknown as number
  form.quote_date = ''
  form.valid_date = ''
  form.remark = ''
  form.items = []
  formRef.value?.resetFields()
}

function addItem() {
  form.items.push({
    product_id: null,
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
    const totalAmount = form.items.reduce((sum, item) => sum + (item.amount || 0), 0)
    await createQuote({ ...form, total_amount: totalAmount }, form.items)
    ElMessage.success('创建成功')
    dialogVisible.value = false
    loadQuotes()
  } catch {
  } finally {
    submitLoading.value = false
  }
}

async function viewDetail(row: QuoteItem) {
  currentQuote.value = row
  currentQuoteItems.value = row.items || []
  detailVisible.value = true
}

async function updateStatus(id: number, status: number) {
  try {
    await ElMessageBox.confirm('确认更新状态？', '提示', { type: 'warning' })
    await updateQuoteStatus(id, status)
    ElMessage.success('状态更新成功')
    loadQuotes()
  } catch {
  }
}

async function handleDelete(row: QuoteItem) {
  try {
    await ElMessageBox.confirm(`确认删除报价单「${row.quote_no}」？`, '提示', { type: 'warning' })
    await deleteQuote(row.id)
    ElMessage.success('删除成功')
    loadQuotes()
  } catch {
  }
}

onMounted(() => {
  loadQuotes()
  loadCustomers()
  loadProducts()
})
</script>

<style scoped>
.quote-container {
  padding: 20px;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
</style>
