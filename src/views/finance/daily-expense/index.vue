<template>
  <div class="finance-container">
    <div class="toolbar">
      <div class="search-group">
        <el-input
          v-model="searchKey"
          placeholder="搜索单据号/支出项目"
          clearable
          style="width: 240px"
          :prefix-icon="Search"
          @clear="loadData"
          @keyup.enter="loadData"
        />
        <el-select v-model="categoryFilter" placeholder="费用类型" clearable style="width: 160px" @change="loadData">
          <el-option v-for="cat in categories" :key="cat.id" :label="cat.category_name" :value="cat.id" />
        </el-select>
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="YYYY-MM-DD"
          style="width: 260px"
          @change="loadData"
        />
      </div>
      <el-button type="primary" :icon="Plus" @click="openDialog()">新增支出</el-button>
    </div>

    <el-table :data="filteredList" border stripe row-key="id" v-loading="loading">
      <el-table-column prop="expense_no" label="单据号" width="160" />
      <el-table-column prop="expense_date" label="支出日期" width="120" />
      <el-table-column prop="category_name" label="费用类型" width="120" />
      <el-table-column prop="title" label="支出项目" min-width="180" />
      <el-table-column prop="amount" label="金额" width="130" align="right">
        <template #default="{ row }">¥{{ formatNumber(row.amount) }}</template>
      </el-table-column>
      <el-table-column prop="payment_method" label="支付方式" width="100" align="center">
        <template #default="{ row }">{{ getMethodText(row.payment_method) }}</template>
      </el-table-column>
      <el-table-column prop="recipient" label="收款方" min-width="140" />
      <el-table-column prop="operator" label="经办人" width="100" />
      <el-table-column prop="remark" label="备注" min-width="140" show-overflow-tooltip />
      <el-table-column prop="created_at" label="创建时间" width="160" />
      <el-table-column label="操作" width="200" align="center" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" :icon="Edit" @click="openDialog(row)">编辑</el-button>
          <el-button link type="danger" :icon="Delete" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑日常支出' : '新增日常支出'"
      width="600px"
      :close-on-click-modal="false"
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="110px">
        <el-form-item label="单据号" prop="expense_no">
          <el-input v-model="form.expense_no" placeholder="自动生成或手动输入" />
        </el-form-item>
        <el-form-item label="支出日期" prop="expense_date">
          <el-date-picker v-model="form.expense_date" type="date" value-format="YYYY-MM-DD" style="width: 100%" />
        </el-form-item>
        <el-form-item label="费用类型" prop="category_id">
          <el-select v-model="form.category_id" placeholder="请选择费用类型" style="width: 100%">
            <el-option v-for="cat in categories" :key="cat.id" :label="cat.category_name" :value="cat.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="支出项目" prop="title">
          <el-input v-model="form.title" placeholder="请输入支出项目" />
        </el-form-item>
        <el-form-item label="金额" prop="amount">
          <el-input-number v-model="form.amount" :min="0" :precision="2" :step="100" style="width: 100%" />
        </el-form-item>
        <el-form-item label="支付方式" prop="payment_method">
          <el-select v-model="form.payment_method" placeholder="请选择支付方式" style="width: 100%">
            <el-option label="银行转账" value="bank" />
            <el-option label="现金" value="cash" />
            <el-option label="支票" value="check" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="收款方" prop="recipient">
          <el-input v-model="form.recipient" placeholder="请输入收款方" />
        </el-form-item>
        <el-form-item label="经办人" prop="operator">
          <el-input v-model="form.operator" placeholder="请输入经办人" />
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" type="textarea" :rows="3" placeholder="请输入备注" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmit">确认</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { Search, Plus, Edit, Delete } from '@element-plus/icons-vue'
import {
  getDailyExpenseList,
  createDailyExpense,
  updateDailyExpense,
  deleteDailyExpense,
  getExpenseCategoryList
} from '@/api/finance'

interface DailyExpenseItem {
  id: number
  expense_no: string
  expense_date: string
  category_id: number
  category_name: string
  title: string
  amount: number
  payment_method: string
  recipient: string
  operator: string
  remark: string
  created_at: string
}

interface CategoryItem {
  id: number
  category_name: string
}

const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)
const searchKey = ref('')
const categoryFilter = ref<number | null>(null)
const dateRange = ref<string[]>([])
const currentId = ref(0)

const list = ref<DailyExpenseItem[]>([])
const categories = ref<CategoryItem[]>([])

const formRef = ref<FormInstance>()

const form = reactive({
  expense_no: '',
  expense_date: '',
  category_id: null as unknown as number,
  title: '',
  amount: 0,
  payment_method: 'cash',
  recipient: '',
  operator: '',
  remark: '',
})

const rules: FormRules = {
  expense_date: [{ required: true, message: '请选择支出日期', trigger: 'change' }],
  category_id: [{ required: true, message: '请选择费用类型', trigger: 'change' }],
  title: [{ required: true, message: '请输入支出项目', trigger: 'blur' }],
  amount: [{ required: true, message: '请输入金额', trigger: 'blur' }],
}

const filteredList = computed(() => {
  let result = list.value
  if (searchKey.value) {
    result = result.filter(
      r => r.expense_no.includes(searchKey.value) || r.title.includes(searchKey.value)
    )
  }
  if (categoryFilter.value !== null) {
    result = result.filter(r => r.category_id === categoryFilter.value)
  }
  return result
})

function formatNumber(num: number): string {
  return (num || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function getMethodText(method: string): string {
  const map: Record<string, string> = {
    bank: '银行转账',
    cash: '现金',
    check: '支票',
    other: '其他',
  }
  return map[method] || method
}

async function loadCategories() {
  try {
    const res: any = await getExpenseCategoryList()
    categories.value = res.data || mockCategories
  } catch {
    categories.value = mockCategories
  }
}

const mockCategories: CategoryItem[] = [
  { id: 1, category_name: '水电费' },
  { id: 2, category_name: '物业费' },
  { id: 3, category_name: '办公耗材' },
  { id: 4, category_name: '设备维修' },
  { id: 5, category_name: '快递物流' },
  { id: 6, category_name: '其他支出' },
]

async function loadData() {
  loading.value = true
  try {
    const res: any = await getDailyExpenseList()
    list.value = res.data || mockData
  } catch {
    list.value = mockData
  } finally {
    loading.value = false
  }
}

const mockData: DailyExpenseItem[] = [
  { id: 1, expense_no: 'DE202401001', expense_date: '2024-01-05', category_id: 1, category_name: '水电费', title: '1月办公室电费', amount: 2850, payment_method: 'bank', recipient: '国家电网', operator: '王出纳', remark: '', created_at: '2024-01-05 10:00:00' },
  { id: 2, expense_no: 'DE202401002', expense_date: '2024-01-08', category_id: 3, category_name: '办公耗材', title: '打印墨盒更换', amount: 680, payment_method: 'cash', recipient: '办公耗材店', operator: '王出纳', remark: '', created_at: '2024-01-08 14:30:00' },
  { id: 3, expense_no: 'DE202401003', expense_date: '2024-01-10', category_id: 2, category_name: '物业费', title: 'Q1物业费', amount: 15000, payment_method: 'bank', recipient: '物业公司', operator: '王出纳', remark: '', created_at: '2024-01-10 09:15:00' },
  { id: 4, expense_no: 'DE202401004', expense_date: '2024-01-15', category_id: 5, category_name: '快递物流', title: '本月快递费', amount: 420, payment_method: 'cash', recipient: '顺丰快递', operator: '行政小李', remark: '日常寄件', created_at: '2024-01-15 16:20:00' },
]

function openDialog(row?: DailyExpenseItem) {
  isEdit.value = !!row
  if (row) {
    currentId.value = row.id
    form.expense_no = row.expense_no
    form.expense_date = row.expense_date
    form.category_id = row.category_id
    form.title = row.title
    form.amount = row.amount
    form.payment_method = row.payment_method
    form.recipient = row.recipient
    form.operator = row.operator
    form.remark = row.remark
  } else {
    currentId.value = 0
  }
  dialogVisible.value = true
}

function resetForm() {
  form.expense_no = ''
  form.expense_date = ''
  form.category_id = null as unknown as number
  form.title = ''
  form.amount = 0
  form.payment_method = 'cash'
  form.recipient = ''
  form.operator = ''
  form.remark = ''
  formRef.value?.resetFields()
}

async function handleSubmit() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  submitLoading.value = true
  try {
    let res: any
    if (isEdit.value) {
      res = await updateDailyExpense(currentId.value, { ...form })
    } else {
      res = await createDailyExpense({ ...form })
    }
    if (res && res.data !== null && res.data !== undefined) {
      ElMessage.success(isEdit.value ? '修改成功' : '新增成功')
      dialogVisible.value = false
      loadData()
    } else {
      ElMessage.warning(res?.message || '操作失败')
    }
  } catch (err: any) {
    ElMessage.error(err?.message || '操作失败')
  } finally {
    submitLoading.value = false
  }
}

async function handleDelete(row: DailyExpenseItem) {
  try {
    await ElMessageBox.confirm(`确认删除支出记录「${row.expense_no}」？`, '提示', { type: 'warning' })
    await deleteDailyExpense(row.id)
    ElMessage.success('删除成功')
    loadData()
  } catch {
  }
}

onMounted(() => {
  loadCategories()
  loadData()
})
</script>

<style scoped>
.finance-container {
  padding: 20px;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.search-group {
  display: flex;
  gap: 12px;
  align-items: center;
}
</style>
