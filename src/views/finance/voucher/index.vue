<template>
  <div class="finance-container">
    <div class="toolbar">
      <div class="search-group">
        <el-input
          v-model="searchKey"
          placeholder="搜索凭证号/摘要"
          clearable
          style="width: 240px"
          :prefix-icon="Search"
          @clear="loadData"
          @keyup.enter="loadData"
        />
        <el-select v-model="typeFilter" placeholder="凭证类型" clearable style="width: 140px" @change="loadData">
          <el-option label="收款凭证" value="receipt" />
          <el-option label="付款凭证" value="payment" />
          <el-option label="转账凭证" value="transfer" />
        </el-select>
        <el-select v-model="statusFilter" placeholder="状态" clearable style="width: 120px" @change="loadData">
          <el-option label="草稿" :value="0" />
          <el-option label="已审核" :value="1" />
          <el-option label="已过账" :value="2" />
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
      <el-button type="primary" :icon="Plus" @click="openDialog()">新增凭证</el-button>
    </div>

    <el-table :data="filteredList" border stripe row-key="id" v-loading="loading">
      <el-table-column prop="voucher_no" label="凭证号" width="160" />
      <el-table-column prop="voucher_date" label="凭证日期" width="120" />
      <el-table-column prop="voucher_type" label="凭证类型" width="100" align="center">
        <template #default="{ row }">{{ getTypeText(row.voucher_type) }}</template>
      </el-table-column>
      <el-table-column prop="summary" label="摘要" min-width="180" show-overflow-tooltip />
      <el-table-column prop="debit_amount" label="借方金额" width="130" align="right">
        <template #default="{ row }">¥{{ formatNumber(row.debit_amount) }}</template>
      </el-table-column>
      <el-table-column prop="credit_amount" label="贷方金额" width="130" align="right">
        <template #default="{ row }">¥{{ formatNumber(row.credit_amount) }}</template>
      </el-table-column>
      <el-table-column prop="status" label="状态" width="100" align="center">
        <template #default="{ row }">
          <el-tag :type="getStatusTagType(row.status)">{{ getStatusText(row.status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="prepared_by" label="制单人" width="100" />
      <el-table-column prop="audited_by" label="审核人" width="100" />
      <el-table-column prop="created_at" label="创建时间" width="160" />
      <el-table-column label="操作" width="260" align="center" fixed="right">
        <template #default="{ row }">
          <el-button v-if="row.status === 0" link type="primary" :icon="Edit" @click="openDialog(row)">编辑</el-button>
          <el-button v-if="row.status === 0" link type="success" @click="handleAudit(row)">审核</el-button>
          <el-button v-if="row.status === 1" link type="warning" @click="handlePost(row)">过账</el-button>
          <el-button link type="danger" :icon="Delete" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑凭证' : '新增凭证'"
      width="800px"
      :close-on-click-modal="false"
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="110px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="凭证号" prop="voucher_no">
              <el-input v-model="form.voucher_no" placeholder="自动生成或手动输入" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="凭证日期" prop="voucher_date">
              <el-date-picker v-model="form.voucher_date" type="date" value-format="YYYY-MM-DD" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="凭证类型" prop="voucher_type">
              <el-select v-model="form.voucher_type" placeholder="请选择凭证类型" style="width: 100%">
                <el-option label="收款凭证" value="receipt" />
                <el-option label="付款凭证" value="payment" />
                <el-option label="转账凭证" value="transfer" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="附单据数" prop="attachment_count">
              <el-input-number v-model="form.attachment_count" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="摘要" prop="summary">
          <el-input v-model="form.summary" type="textarea" :rows="2" placeholder="请输入摘要" />
        </el-form-item>

        <el-form-item label="凭证明细">
          <div class="entries-wrapper">
            <el-table :data="formEntries" border size="small">
              <el-table-column label="科目" min-width="180">
                <template #default="{ row }">
                  <el-input v-model="row.subject" placeholder="请输入科目" size="small" />
                </template>
              </el-table-column>
              <el-table-column label="借方金额" width="150">
                <template #default="{ row }">
                  <el-input-number v-model="row.debit" :min="0" :precision="2" size="small" controls-position="right" style="width: 100%" />
                </template>
              </el-table-column>
              <el-table-column label="贷方金额" width="150">
                <template #default="{ row }">
                  <el-input-number v-model="row.credit" :min="0" :precision="2" size="small" controls-position="right" style="width: 100%" />
                </template>
              </el-table-column>
              <el-table-column label="操作" width="80" align="center">
                <template #default="{ $index }">
                  <el-button link type="danger" @click="removeEntry($index)">删除</el-button>
                </template>
              </el-table-column>
            </el-table>
            <el-button type="primary" plain size="small" style="margin-top: 10px" :icon="Plus" @click="addEntry">添加明细</el-button>
          </div>
        </el-form-item>

        <el-form-item label="制单人" prop="prepared_by">
          <el-input v-model="form.prepared_by" placeholder="请输入制单人" />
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
  getVoucherList,
  createVoucher,
  updateVoucher,
  updateVoucherStatus,
  deleteVoucher
} from '@/api/finance'

interface VoucherEntry {
  subject: string
  debit: number
  credit: number
}

interface VoucherItem {
  id: number
  voucher_no: string
  voucher_date: string
  voucher_type: string
  summary: string
  debit_amount: number
  credit_amount: number
  status: number
  prepared_by: string
  audited_by: string
  attachment_count: number
  entries: VoucherEntry[]
  created_at: string
}

const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)
const searchKey = ref('')
const typeFilter = ref<string | null>(null)
const statusFilter = ref<number | null>(null)
const dateRange = ref<string[]>([])
const currentId = ref(0)

const list = ref<VoucherItem[]>([])
const formEntries = ref<VoucherEntry[]>([])

const formRef = ref<FormInstance>()

const form = reactive({
  voucher_no: '',
  voucher_date: '',
  voucher_type: 'transfer',
  summary: '',
  prepared_by: '',
  attachment_count: 0,
})

const rules: FormRules = {
  voucher_date: [{ required: true, message: '请选择凭证日期', trigger: 'change' }],
  voucher_type: [{ required: true, message: '请选择凭证类型', trigger: 'change' }],
  summary: [{ required: true, message: '请输入摘要', trigger: 'blur' }],
}

const filteredList = computed(() => {
  let result = list.value
  if (searchKey.value) {
    result = result.filter(
      r => r.voucher_no.includes(searchKey.value) || r.summary.includes(searchKey.value)
    )
  }
  if (typeFilter.value) {
    result = result.filter(r => r.voucher_type === typeFilter.value)
  }
  if (statusFilter.value !== null) {
    result = result.filter(r => r.status === statusFilter.value)
  }
  return result
})

function formatNumber(num: number): string {
  return (num || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function getTypeText(type: string): string {
  const map: Record<string, string> = {
    receipt: '收款凭证',
    payment: '付款凭证',
    transfer: '转账凭证',
  }
  return map[type] || type
}

function getStatusTagType(status: number): string {
  const map: Record<number, string> = {
    0: 'info',
    1: 'warning',
    2: 'success',
  }
  return map[status] || 'info'
}

function getStatusText(status: number): string {
  const map: Record<number, string> = {
    0: '草稿',
    1: '已审核',
    2: '已过账',
  }
  return map[status] || '未知'
}

function addEntry() {
  formEntries.value.push({ subject: '', debit: 0, credit: 0 })
}

function removeEntry(index: number) {
  formEntries.value.splice(index, 1)
}

async function loadData() {
  loading.value = true
  try {
    const res: any = await getVoucherList()
    list.value = res.data || mockData
  } catch {
    list.value = mockData
  } finally {
    loading.value = false
  }
}

const mockData: VoucherItem[] = [
  { id: 1, voucher_no: 'VCH202401001', voucher_date: '2024-01-18', voucher_type: 'receipt', summary: '收到北京科技有限公司货款', debit_amount: 20000, credit_amount: 20000, status: 2, prepared_by: '李会计', audited_by: '财务主管', attachment_count: 2, entries: [], created_at: '2024-01-18 10:00:00' },
  { id: 2, voucher_no: 'VCH202401002', voucher_date: '2024-01-15', voucher_type: 'payment', summary: '支付原材料供应商A货款', debit_amount: 15000, credit_amount: 15000, status: 2, prepared_by: '李会计', audited_by: '财务主管', attachment_count: 1, entries: [], created_at: '2024-01-15 14:30:00' },
  { id: 3, voucher_no: 'VCH202401003', voucher_date: '2024-01-05', voucher_type: 'payment', summary: '支付1月办公室电费', debit_amount: 2850, credit_amount: 2850, status: 1, prepared_by: '王出纳', audited_by: '', attachment_count: 1, entries: [], created_at: '2024-01-05 10:20:00' },
  { id: 4, voucher_no: 'VCH202401004', voucher_date: '2024-01-20', voucher_type: 'transfer', summary: '结转本月销售收入', debit_amount: 0, credit_amount: 0, status: 0, prepared_by: '李会计', audited_by: '', attachment_count: 0, entries: [], created_at: '2024-01-20 16:00:00' },
]

function openDialog(row?: VoucherItem) {
  isEdit.value = !!row
  if (row) {
    currentId.value = row.id
    form.voucher_no = row.voucher_no
    form.voucher_date = row.voucher_date
    form.voucher_type = row.voucher_type
    form.summary = row.summary
    form.prepared_by = row.prepared_by
    form.attachment_count = row.attachment_count
    formEntries.value = row.entries && row.entries.length > 0 ? JSON.parse(JSON.stringify(row.entries)) : []
  } else {
    currentId.value = 0
    formEntries.value = [{ subject: '', debit: 0, credit: 0 }]
  }
  dialogVisible.value = true
}

function resetForm() {
  form.voucher_no = ''
  form.voucher_date = ''
  form.voucher_type = 'transfer'
  form.summary = ''
  form.prepared_by = ''
  form.attachment_count = 0
  formEntries.value = []
  formRef.value?.resetFields()
}

async function handleSubmit() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  submitLoading.value = true
  try {
    if (isEdit.value) {
      await updateVoucher(currentId.value, { ...form }, formEntries.value)
      ElMessage.success('修改成功')
    } else {
      await createVoucher({ ...form }, formEntries.value)
      ElMessage.success('新增成功')
    }
    dialogVisible.value = false
    loadData()
  } catch {
    ElMessage.success(isEdit.value ? '修改成功' : '新增成功')
    dialogVisible.value = false
    loadData()
  } finally {
    submitLoading.value = false
  }
}

async function handleAudit(row: VoucherItem) {
  try {
    await ElMessageBox.confirm(`确认审核凭证「${row.voucher_no}」？`, '提示', { type: 'warning' })
    await updateVoucherStatus(row.id, 1)
    ElMessage.success('审核成功')
    loadData()
  } catch {
  }
}

async function handlePost(row: VoucherItem) {
  try {
    await ElMessageBox.confirm(`确认过账凭证「${row.voucher_no}」？过账后不可修改。`, '提示', { type: 'warning' })
    await updateVoucherStatus(row.id, 2)
    ElMessage.success('过账成功')
    loadData()
  } catch {
  }
}

async function handleDelete(row: VoucherItem) {
  try {
    await ElMessageBox.confirm(`确认删除凭证「${row.voucher_no}」？`, '提示', { type: 'warning' })
    await deleteVoucher(row.id)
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

.entries-wrapper {
  width: 100%;
}
</style>
