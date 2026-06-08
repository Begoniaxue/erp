<template>
  <div class="finance-container">
    <div class="toolbar">
      <div class="search-group">
        <el-input
          v-model="searchKey"
          placeholder="搜索单据编号/往来单位"
          clearable
          style="width: 240px"
          :prefix-icon="Search"
          @clear="loadData"
          @keyup.enter="loadData"
        />
        <el-select v-model="typeFilter" placeholder="类型" clearable style="width: 120px" @change="loadData">
          <el-option label="收款" :value="1" />
          <el-option label="付款" :value="2" />
        </el-select>
        <el-select v-model="methodFilter" placeholder="支付方式" clearable style="width: 140px" @change="loadData">
          <el-option label="银行转账" value="bank" />
          <el-option label="现金" value="cash" />
          <el-option label="支票" value="check" />
          <el-option label="其他" value="other" />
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
      <el-button type="primary" :icon="Plus" @click="openDialog()">新增登记</el-button>
    </div>

    <el-table :data="filteredList" border stripe row-key="id" v-loading="loading">
      <el-table-column prop="payment_no" label="单据编号" width="160" />
      <el-table-column prop="type" label="类型" width="80" align="center">
        <template #default="{ row }">
          <el-tag :type="row.type === 1 ? 'success' : 'warning'">{{ row.type === 1 ? '收款' : '付款' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="partner_name" label="往来单位" min-width="160" />
      <el-table-column prop="related_no" label="关联单据" width="160" />
      <el-table-column prop="amount" label="金额" width="130" align="right">
        <template #default="{ row }">
          <span :class="row.type === 1 ? 'text-success' : 'text-warning'">
            {{ row.type === 1 ? '+' : '-' }}¥{{ formatNumber(row.amount) }}
          </span>
        </template>
      </el-table-column>
      <el-table-column prop="payment_method" label="支付方式" width="100" align="center">
        <template #default="{ row }">{{ getMethodText(row.payment_method) }}</template>
      </el-table-column>
      <el-table-column prop="payment_date" label="收付日期" width="120" />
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
      :title="isEdit ? '编辑收付款' : '新增收付款'"
      width="600px"
      :close-on-click-modal="false"
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="110px">
        <el-form-item label="单据编号" prop="payment_no">
          <el-input v-model="form.payment_no" placeholder="自动生成或手动输入" />
        </el-form-item>
        <el-form-item label="类型" prop="type">
          <el-radio-group v-model="form.type">
            <el-radio :value="1">收款</el-radio>
            <el-radio :value="2">付款</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="往来单位" prop="partner_name">
          <el-input v-model="form.partner_name" placeholder="请输入客户/供应商名称" />
        </el-form-item>
        <el-form-item label="关联单据" prop="related_no">
          <el-input v-model="form.related_no" placeholder="请输入关联单据号" />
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
        <el-form-item label="收付日期" prop="payment_date">
          <el-date-picker v-model="form.payment_date" type="date" value-format="YYYY-MM-DD" style="width: 100%" />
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
  getPaymentList,
  createPayment,
  updatePayment,
  deletePayment
} from '@/api/finance'

interface PaymentItem {
  id: number
  payment_no: string
  type: number
  partner_name: string
  related_no: string
  amount: number
  payment_method: string
  payment_date: string
  operator: string
  remark: string
  created_at: string
}

const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)
const searchKey = ref('')
const typeFilter = ref<number | null>(null)
const methodFilter = ref<string | null>(null)
const dateRange = ref<string[]>([])
const currentId = ref(0)

const list = ref<PaymentItem[]>([])

const formRef = ref<FormInstance>()

const form = reactive({
  payment_no: '',
  type: 1,
  partner_name: '',
  related_no: '',
  amount: 0,
  payment_method: 'bank',
  payment_date: '',
  operator: '',
  remark: '',
})

const rules: FormRules = {
  type: [{ required: true, message: '请选择类型', trigger: 'change' }],
  partner_name: [{ required: true, message: '请输入往来单位', trigger: 'blur' }],
  amount: [{ required: true, message: '请输入金额', trigger: 'blur' }],
  payment_method: [{ required: true, message: '请选择支付方式', trigger: 'change' }],
  payment_date: [{ required: true, message: '请选择收付日期', trigger: 'change' }],
}

const filteredList = computed(() => {
  let result = list.value
  if (searchKey.value) {
    result = result.filter(
      r => r.payment_no.includes(searchKey.value) || r.partner_name.includes(searchKey.value)
    )
  }
  if (typeFilter.value !== null) {
    result = result.filter(r => r.type === typeFilter.value)
  }
  if (methodFilter.value) {
    result = result.filter(r => r.payment_method === methodFilter.value)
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

async function loadData() {
  loading.value = true
  try {
    const res: any = await getPaymentList()
    list.value = res.data || mockData
  } catch {
    list.value = mockData
  } finally {
    loading.value = false
  }
}

const mockData: PaymentItem[] = [
  { id: 1, payment_no: 'PAY202401001', type: 1, partner_name: '北京科技有限公司', related_no: 'AR202401001', amount: 20000, payment_method: 'bank', payment_date: '2024-01-18', operator: '张经理', remark: '首付款', created_at: '2024-01-18 10:00:00' },
  { id: 2, payment_no: 'PAY202401002', type: 2, partner_name: '原材料供应商A', related_no: 'AP202401001', amount: 15000, payment_method: 'bank', payment_date: '2024-01-15', operator: '李会计', remark: '分期付款首期', created_at: '2024-01-15 14:30:00' },
  { id: 3, payment_no: 'PAY202401003', type: 1, partner_name: '广州电子有限公司', related_no: 'AR202401003', amount: 120000, payment_method: 'bank', payment_date: '2024-01-20', operator: '张经理', remark: '全款到账', created_at: '2024-01-20 09:15:00' },
  { id: 4, payment_no: 'PAY202401004', type: 2, partner_name: '办公文具店', related_no: '', amount: 580, payment_method: 'cash', payment_date: '2024-01-22', operator: '王出纳', remark: '办公用品采购', created_at: '2024-01-22 16:40:00' },
]

function openDialog(row?: PaymentItem) {
  isEdit.value = !!row
  if (row) {
    currentId.value = row.id
    form.payment_no = row.payment_no
    form.type = row.type
    form.partner_name = row.partner_name
    form.related_no = row.related_no
    form.amount = row.amount
    form.payment_method = row.payment_method
    form.payment_date = row.payment_date
    form.operator = row.operator
    form.remark = row.remark
  } else {
    currentId.value = 0
  }
  dialogVisible.value = true
}

function resetForm() {
  form.payment_no = ''
  form.type = 1
  form.partner_name = ''
  form.related_no = ''
  form.amount = 0
  form.payment_method = 'bank'
  form.payment_date = ''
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
      res = await updatePayment(currentId.value, { ...form })
    } else {
      res = await createPayment({ ...form })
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

async function handleDelete(row: PaymentItem) {
  try {
    await ElMessageBox.confirm(`确认删除收付款记录「${row.payment_no}」？`, '提示', { type: 'warning' })
    await deletePayment(row.id)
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

.text-success {
  color: #67c23a;
  font-weight: 600;
}

.text-warning {
  color: #e6a23c;
  font-weight: 600;
}
</style>
