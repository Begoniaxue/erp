<template>
  <div class="finance-container">
    <div class="toolbar">
      <div class="search-group">
        <el-input
          v-model="searchKey"
          placeholder="搜索单据编号/客户名称"
          clearable
          style="width: 240px"
          :prefix-icon="Search"
          @clear="loadData"
          @keyup.enter="loadData"
        />
        <el-select v-model="statusFilter" placeholder="状态" clearable style="width: 140px" @change="loadData">
          <el-option label="未收款" :value="1" />
          <el-option label="部分收款" :value="2" />
          <el-option label="已收款" :value="3" />
          <el-option label="已逾期" :value="4" />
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
      <el-button type="primary" :icon="Plus" @click="openDialog()">新增应收</el-button>
    </div>

    <el-table :data="filteredList" border stripe row-key="id" v-loading="loading">
      <el-table-column prop="receivable_no" label="单据编号" width="160" />
      <el-table-column prop="customer_name" label="客户名称" min-width="160" />
      <el-table-column prop="order_no" label="关联订单" width="160" />
      <el-table-column prop="total_amount" label="应收金额" width="120" align="right">
        <template #default="{ row }">¥{{ formatNumber(row.total_amount) }}</template>
      </el-table-column>
      <el-table-column prop="paid_amount" label="已收金额" width="120" align="right">
        <template #default="{ row }">¥{{ formatNumber(row.paid_amount) }}</template>
      </el-table-column>
      <el-table-column prop="unpaid_amount" label="未收金额" width="120" align="right">
        <template #default="{ row }">
          <span class="text-danger">¥{{ formatNumber(row.unpaid_amount) }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="due_date" label="到期日期" width="120" />
      <el-table-column prop="status" label="状态" width="100" align="center">
        <template #default="{ row }">
          <el-tag :type="getStatusTagType(row.status)">{{ getStatusText(row.status) }}</el-tag>
        </template>
      </el-table-column>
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
      :title="isEdit ? '编辑应收账款' : '新增应收账款'"
      width="600px"
      :close-on-click-modal="false"
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="110px">
        <el-form-item label="单据编号" prop="receivable_no">
          <el-input v-model="form.receivable_no" placeholder="自动生成或手动输入" />
        </el-form-item>
        <el-form-item label="客户名称" prop="customer_name">
          <el-input v-model="form.customer_name" placeholder="请输入客户名称" />
        </el-form-item>
        <el-form-item label="关联订单" prop="order_no">
          <el-input v-model="form.order_no" placeholder="请输入关联订单号" />
        </el-form-item>
        <el-form-item label="应收金额" prop="total_amount">
          <el-input-number v-model="form.total_amount" :min="0" :precision="2" :step="100" style="width: 100%" />
        </el-form-item>
        <el-form-item label="已收金额" prop="paid_amount">
          <el-input-number v-model="form.paid_amount" :min="0" :precision="2" :step="100" style="width: 100%" />
        </el-form-item>
        <el-form-item label="到期日期" prop="due_date">
          <el-date-picker v-model="form.due_date" type="date" value-format="YYYY-MM-DD" style="width: 100%" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio :value="1">未收款</el-radio>
            <el-radio :value="2">部分收款</el-radio>
            <el-radio :value="3">已收款</el-radio>
          </el-radio-group>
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
  getReceivableList,
  createReceivable,
  updateReceivable,
  deleteReceivable
} from '@/api/finance'

interface ReceivableItem {
  id: number
  receivable_no: string
  customer_name: string
  order_no: string
  total_amount: number
  paid_amount: number
  unpaid_amount: number
  due_date: string
  status: number
  remark: string
  created_at: string
}

const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)
const searchKey = ref('')
const statusFilter = ref<number | null>(null)
const dateRange = ref<string[]>([])
const currentId = ref(0)

const list = ref<ReceivableItem[]>([])

const formRef = ref<FormInstance>()

const form = reactive({
  receivable_no: '',
  customer_name: '',
  order_no: '',
  total_amount: 0,
  paid_amount: 0,
  due_date: '',
  status: 1,
  remark: '',
})

const rules: FormRules = {
  customer_name: [{ required: true, message: '请输入客户名称', trigger: 'blur' }],
  total_amount: [{ required: true, message: '请输入应收金额', trigger: 'blur' }],
  due_date: [{ required: true, message: '请选择到期日期', trigger: 'change' }],
}

const filteredList = computed(() => {
  let result = list.value
  if (searchKey.value) {
    result = result.filter(
      r => r.receivable_no.includes(searchKey.value) || r.customer_name.includes(searchKey.value)
    )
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
    1: 'danger',
    2: 'warning',
    3: 'success',
    4: 'info',
  }
  return map[status] || 'info'
}

function getStatusText(status: number): string {
  const map: Record<number, string> = {
    1: '未收款',
    2: '部分收款',
    3: '已收款',
    4: '已逾期',
  }
  return map[status] || '未知'
}

async function loadData() {
  loading.value = true
  try {
    const res: any = await getReceivableList()
    list.value = res.data || mockData
  } catch {
    list.value = mockData
  } finally {
    loading.value = false
  }
}

const mockData: ReceivableItem[] = [
  { id: 1, receivable_no: 'AR202401001', customer_name: '北京科技有限公司', order_no: 'SO202401001', total_amount: 50000, paid_amount: 20000, unpaid_amount: 30000, due_date: '2024-02-01', status: 2, remark: '首付款已收', created_at: '2024-01-15 10:30:00' },
  { id: 2, receivable_no: 'AR202401002', customer_name: '上海贸易有限公司', order_no: 'SO202401002', total_amount: 80000, paid_amount: 0, unpaid_amount: 80000, due_date: '2024-01-25', status: 4, remark: '已逾期请催款', created_at: '2024-01-10 09:15:00' },
  { id: 3, receivable_no: 'AR202401003', customer_name: '广州电子有限公司', order_no: 'SO202401003', total_amount: 120000, paid_amount: 120000, unpaid_amount: 0, due_date: '2024-02-10', status: 3, remark: '', created_at: '2024-01-18 14:20:00' },
  { id: 4, receivable_no: 'AR202401004', customer_name: '深圳创新科技', order_no: 'SO202401004', total_amount: 65000, paid_amount: 0, unpaid_amount: 65000, due_date: '2024-02-15', status: 1, remark: '', created_at: '2024-01-20 16:45:00' },
]

function openDialog(row?: ReceivableItem) {
  isEdit.value = !!row
  if (row) {
    currentId.value = row.id
    form.receivable_no = row.receivable_no
    form.customer_name = row.customer_name
    form.order_no = row.order_no
    form.total_amount = row.total_amount
    form.paid_amount = row.paid_amount
    form.due_date = row.due_date
    form.status = row.status
    form.remark = row.remark
  } else {
    currentId.value = 0
  }
  dialogVisible.value = true
}

function resetForm() {
  form.receivable_no = ''
  form.customer_name = ''
  form.order_no = ''
  form.total_amount = 0
  form.paid_amount = 0
  form.due_date = ''
  form.status = 1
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
      res = await updateReceivable(currentId.value, { ...form })
    } else {
      res = await createReceivable({ ...form })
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

async function handleDelete(row: ReceivableItem) {
  try {
    await ElMessageBox.confirm(`确认删除应收账款「${row.receivable_no}」？`, '提示', { type: 'warning' })
    await deleteReceivable(row.id)
    ElMessage.success('删除成功')
    loadData()
  } catch {
  }
}

onMounted(() => {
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

.text-danger {
  color: #f56c6c;
  font-weight: 600;
}
</style>
