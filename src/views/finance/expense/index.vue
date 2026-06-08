<template>
  <div class="finance-container">
    <div class="toolbar">
      <div class="search-group">
        <el-input
          v-model="searchKey"
          placeholder="搜索报销单号/申请人"
          clearable
          style="width: 240px"
          :prefix-icon="Search"
          @clear="loadData"
          @keyup.enter="loadData"
        />
        <el-select v-model="categoryFilter" placeholder="费用类型" clearable style="width: 160px" @change="loadData">
          <el-option v-for="cat in categories" :key="cat.id" :label="cat.category_name" :value="cat.id" />
        </el-select>
        <el-select v-model="statusFilter" placeholder="状态" clearable style="width: 140px" @change="loadData">
          <el-option label="待提交" :value="0" />
          <el-option label="待审批" :value="1" />
          <el-option label="已通过" :value="2" />
          <el-option label="已驳回" :value="3" />
          <el-option label="已报销" :value="4" />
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
      <el-button type="primary" :icon="Plus" @click="openDialog()">新增报销</el-button>
    </div>

    <el-table :data="filteredList" border stripe row-key="id" v-loading="loading">
      <el-table-column prop="expense_no" label="报销单号" width="160" />
      <el-table-column prop="applicant" label="申请人" width="100" />
      <el-table-column prop="category_name" label="费用类型" width="120" />
      <el-table-column prop="title" label="报销事由" min-width="180" />
      <el-table-column prop="amount" label="报销金额" width="130" align="right">
        <template #default="{ row }">¥{{ formatNumber(row.amount) }}</template>
      </el-table-column>
      <el-table-column prop="expense_date" label="发生日期" width="120" />
      <el-table-column prop="status" label="状态" width="100" align="center">
        <template #default="{ row }">
          <el-tag :type="getStatusTagType(row.status)">{{ getStatusText(row.status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="approver" label="审批人" width="100" />
      <el-table-column prop="remark" label="备注" min-width="140" show-overflow-tooltip />
      <el-table-column prop="created_at" label="创建时间" width="160" />
      <el-table-column label="操作" width="260" align="center" fixed="right">
        <template #default="{ row }">
          <el-button v-if="row.status === 0" link type="primary" :icon="Edit" @click="openDialog(row)">编辑</el-button>
          <el-button v-if="row.status === 0" link type="success" @click="handleSubmitApproval(row)">提交</el-button>
          <el-button v-if="row.status === 1" link type="success" @click="handleApprove(row)">审批</el-button>
          <el-button v-if="row.status === 2" link type="warning" @click="handleReimburse(row)">报销</el-button>
          <el-button link type="danger" :icon="Delete" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑报销单' : '新增报销单'"
      width="600px"
      :close-on-click-modal="false"
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="110px">
        <el-form-item label="报销单号" prop="expense_no">
          <el-input v-model="form.expense_no" placeholder="自动生成或手动输入" />
        </el-form-item>
        <el-form-item label="申请人" prop="applicant">
          <el-input v-model="form.applicant" placeholder="请输入申请人" />
        </el-form-item>
        <el-form-item label="费用类型" prop="category_id">
          <el-select v-model="form.category_id" placeholder="请选择费用类型" style="width: 100%">
            <el-option v-for="cat in categories" :key="cat.id" :label="cat.category_name" :value="cat.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="报销事由" prop="title">
          <el-input v-model="form.title" placeholder="请输入报销事由" />
        </el-form-item>
        <el-form-item label="报销金额" prop="amount">
          <el-input-number v-model="form.amount" :min="0" :precision="2" :step="100" style="width: 100%" />
        </el-form-item>
        <el-form-item label="发生日期" prop="expense_date">
          <el-date-picker v-model="form.expense_date" type="date" value-format="YYYY-MM-DD" style="width: 100%" />
        </el-form-item>
        <el-form-item label="附件" prop="attachment">
          <el-input v-model="form.attachment" placeholder="附件链接或说明" />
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
  getExpenseList,
  createExpense,
  updateExpense,
  updateExpenseStatus,
  deleteExpense,
  getExpenseCategoryList
} from '@/api/finance'

interface ExpenseItem {
  id: number
  expense_no: string
  applicant: string
  category_id: number
  category_name: string
  title: string
  amount: number
  expense_date: string
  status: number
  approver: string
  attachment: string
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
const statusFilter = ref<number | null>(null)
const dateRange = ref<string[]>([])
const currentId = ref(0)

const list = ref<ExpenseItem[]>([])
const categories = ref<CategoryItem[]>([])

const formRef = ref<FormInstance>()

const form = reactive({
  expense_no: '',
  applicant: '',
  category_id: null as unknown as number,
  title: '',
  amount: 0,
  expense_date: '',
  attachment: '',
  remark: '',
})

const rules: FormRules = {
  applicant: [{ required: true, message: '请输入申请人', trigger: 'blur' }],
  category_id: [{ required: true, message: '请选择费用类型', trigger: 'change' }],
  title: [{ required: true, message: '请输入报销事由', trigger: 'blur' }],
  amount: [{ required: true, message: '请输入报销金额', trigger: 'blur' }],
  expense_date: [{ required: true, message: '请选择发生日期', trigger: 'change' }],
}

const filteredList = computed(() => {
  let result = list.value
  if (searchKey.value) {
    result = result.filter(
      r => r.expense_no.includes(searchKey.value) || r.applicant.includes(searchKey.value)
    )
  }
  if (categoryFilter.value !== null) {
    result = result.filter(r => r.category_id === categoryFilter.value)
  }
  if (statusFilter.value !== null) {
    result = result.filter(r => r.status === statusFilter.value)
  }
  return result
})

function formatNumber(num: number): string {
  return (num || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function getStatusTagType(status: number): string {
  const map: Record<number, string> = {
    0: 'info',
    1: 'warning',
    2: 'success',
    3: 'danger',
    4: 'success',
  }
  return map[status] || 'info'
}

function getStatusText(status: number): string {
  const map: Record<number, string> = {
    0: '待提交',
    1: '待审批',
    2: '已通过',
    3: '已驳回',
    4: '已报销',
  }
  return map[status] || '未知'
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
  { id: 1, category_name: '差旅费' },
  { id: 2, category_name: '办公用品' },
  { id: 3, category_name: '业务招待费' },
  { id: 4, category_name: '通讯费' },
  { id: 5, category_name: '交通费' },
  { id: 6, category_name: '其他费用' },
]

async function loadData() {
  loading.value = true
  try {
    const res: any = await getExpenseList()
    list.value = res.data || mockData
  } catch {
    list.value = mockData
  } finally {
    loading.value = false
  }
}

const mockData: ExpenseItem[] = [
  { id: 1, expense_no: 'EXP202401001', applicant: '张三', category_id: 1, category_name: '差旅费', title: '北京出差', amount: 3500, expense_date: '2024-01-15', status: 4, approver: '李总', attachment: '', remark: '往返机票+住宿', created_at: '2024-01-16 09:30:00' },
  { id: 2, expense_no: 'EXP202401002', applicant: '李四', category_id: 3, category_name: '业务招待费', title: '客户聚餐', amount: 1280, expense_date: '2024-01-18', status: 2, approver: '王总', attachment: '', remark: '', created_at: '2024-01-19 10:15:00' },
  { id: 3, expense_no: 'EXP202401003', applicant: '王五', category_id: 2, category_name: '办公用品', title: '采购办公文具', amount: 560, expense_date: '2024-01-20', status: 1, approver: '', attachment: '', remark: '打印纸、文件夹等', created_at: '2024-01-21 14:20:00' },
  { id: 4, expense_no: 'EXP202401004', applicant: '赵六', category_id: 5, category_name: '交通费', title: '本月打车费', amount: 320, expense_date: '2024-01-22', status: 0, approver: '', attachment: '', remark: '', created_at: '2024-01-22 16:45:00' },
]

function openDialog(row?: ExpenseItem) {
  isEdit.value = !!row
  if (row) {
    currentId.value = row.id
    form.expense_no = row.expense_no
    form.applicant = row.applicant
    form.category_id = row.category_id
    form.title = row.title
    form.amount = row.amount
    form.expense_date = row.expense_date
    form.attachment = row.attachment
    form.remark = row.remark
  } else {
    currentId.value = 0
  }
  dialogVisible.value = true
}

function resetForm() {
  form.expense_no = ''
  form.applicant = ''
  form.category_id = null as unknown as number
  form.title = ''
  form.amount = 0
  form.expense_date = ''
  form.attachment = ''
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
      res = await updateExpense(currentId.value, { ...form })
    } else {
      res = await createExpense({ data: { ...form }, items: [] })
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

async function handleSubmitApproval(row: ExpenseItem) {
  try {
    await ElMessageBox.confirm(`确认提交报销单「${row.expense_no}」进入审批？`, '提示', { type: 'warning' })
    await updateExpenseStatus(row.id, 1)
    ElMessage.success('提交成功')
    loadData()
  } catch {
  }
}

async function handleApprove(row: ExpenseItem) {
  try {
    const { value } = await ElMessageBox.prompt('请输入审批意见', '审批', {
      confirmButtonText: '通过',
      cancelButtonText: '驳回',
      inputValue: '同意',
    })
    await updateExpenseStatus(row.id, 2)
    ElMessage.success('审批通过')
    loadData()
  } catch (action: any) {
    if (action === 'cancel' || action === 'cancel') {
      await updateExpenseStatus(row.id, 3)
      ElMessage.info('已驳回')
      loadData()
    }
  }
}

async function handleReimburse(row: ExpenseItem) {
  try {
    await ElMessageBox.confirm(`确认报销单「${row.expense_no}」已完成报销打款？`, '提示', { type: 'warning' })
    await updateExpenseStatus(row.id, 4)
    ElMessage.success('报销完成')
    loadData()
  } catch {
  }
}

async function handleDelete(row: ExpenseItem) {
  try {
    await ElMessageBox.confirm(`确认删除报销单「${row.expense_no}」？`, '提示', { type: 'warning' })
    await deleteExpense(row.id)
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
