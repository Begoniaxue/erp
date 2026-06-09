<template>
  <div class="settlement-container">
    <div class="toolbar">
      <el-input
        v-model="searchKey"
        placeholder="搜索对账单号/供应商"
        clearable
        style="width: 240px"
        :prefix-icon="Search"
        @clear="loadSettlements"
        @keyup.enter="loadSettlements"
      />
      <el-button type="primary" :icon="Plus" @click="openDialog()">新增对账单</el-button>
    </div>

    <el-table :data="filteredSettlements" border stripe row-key="id" v-loading="loading">
      <el-table-column prop="settlement_no" label="对账单号" width="160" />
      <el-table-column prop="supplier_name" label="供应商" width="140" />
      <el-table-column prop="period" label="对账期间" width="140" />
      <el-table-column prop="settlement_amount" label="对账金额" width="140" align="right">
        <template #default="{ row }">¥{{ row.settlement_amount }}</template>
      </el-table-column>
      <el-table-column prop="paid_amount" label="已付金额" width="140" align="right">
        <template #default="{ row }">¥{{ row.paid_amount }}</template>
      </el-table-column>
      <el-table-column prop="unpaid_amount" label="未付金额" width="140" align="right">
        <template #default="{ row }">¥{{ row.unpaid_amount }}</template>
      </el-table-column>
      <el-table-column prop="status" label="状态" width="120" align="center">
        <template #default="{ row }">
          <el-tag :type="getStatusTagType(row.status)">{{ getStatusText(row.status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="280" align="center" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" :icon="View" @click="viewDetail(row)">详情</el-button>
          <el-button link type="primary" :icon="Edit" v-if="row.status === 1" @click="openDialog(row)">编辑</el-button>
          <el-button link type="success" v-if="row.status === 1" @click="updateStatus(row.id, 2)">确认对账</el-button>
          <el-button link type="warning" v-if="row.status === 2" @click="handlePay(row)">付款</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑对账单' : '新增对账单'"
      width="700px"
      :close-on-click-modal="false"
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="120px">
        <el-form-item label="对账单号" prop="settlement_no">
          <el-input v-model="form.settlement_no" placeholder="请输入对账单号" />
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
        <el-form-item label="对账期间" prop="period">
          <el-date-picker
            v-model="form.period"
            type="month"
            style="width: 100%"
            value-format="YYYY-MM"
            placeholder="选择对账月份"
          />
        </el-form-item>
        <el-form-item label="对账金额" prop="settlement_amount">
          <el-input-number v-model="form.settlement_amount" :min="0" style="width: 100%" />
        </el-form-item>
        <el-form-item label="已付金额" prop="paid_amount">
          <el-input-number v-model="form.paid_amount" :min="0" style="width: 100%" />
        </el-form-item>
        <el-form-item label="未付金额" prop="unpaid_amount">
          <el-input-number v-model="form.unpaid_amount" :min="0" style="width: 100%" />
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

    <el-dialog v-model="detailVisible" title="对账单详情" width="700px">
      <el-descriptions :column="2" border v-if="currentSettlement">
        <el-descriptions-item label="对账单号">{{ currentSettlement.settlement_no }}</el-descriptions-item>
        <el-descriptions-item label="供应商">{{ currentSettlement.supplier_name }}</el-descriptions-item>
        <el-descriptions-item label="对账期间">{{ currentSettlement.period }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusTagType(currentSettlement.status)">{{ getStatusText(currentSettlement.status) }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="对账金额">¥{{ currentSettlement.settlement_amount }}</el-descriptions-item>
        <el-descriptions-item label="已付金额">¥{{ currentSettlement.paid_amount }}</el-descriptions-item>
        <el-descriptions-item label="未付金额">¥{{ currentSettlement.unpaid_amount }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ currentSettlement.remark }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>

    <el-dialog v-model="payVisible" title="付款登记" width="500px">
      <el-form ref="payFormRef" :model="payForm" :rules="payRules" label-width="100px">
        <el-form-item label="付款金额" prop="amount">
          <el-input-number v-model="payForm.amount" :min="0" style="width: 100%" />
        </el-form-item>
        <el-form-item label="付款日期" prop="pay_date">
          <el-date-picker v-model="payForm.pay_date" type="date" style="width: 100%" value-format="YYYY-MM-DD" />
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="payForm.remark" type="textarea" :rows="2" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="payVisible = false">取消</el-button>
        <el-button type="primary" :loading="payLoading" @click="handlePaySubmit">确认付款</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { Search, Plus, View, Edit } from '@element-plus/icons-vue'
import { getToday } from '@/utils/date'
import { getSupplierList } from '@/api/purchase'

interface SettlementItem {
  id: number
  settlement_no: string
  supplier_id: number
  supplier_name: string
  period: string
  settlement_amount: number
  paid_amount: number
  unpaid_amount: number
  status: number
  remark: string
}

const loading = ref(false)
const submitLoading = ref(false)
const payLoading = ref(false)
const dialogVisible = ref(false)
const detailVisible = ref(false)
const payVisible = ref(false)
const isEdit = ref(false)
const searchKey = ref('')
const currentId = ref(0)
const currentPayId = ref(0)

const settlements = ref<SettlementItem[]>([
  {
    id: 1,
    settlement_no: 'DZ202401001',
    supplier_id: 1,
    supplier_name: '科技有限公司',
    period: '2024-01',
    settlement_amount: 100000,
    paid_amount: 50000,
    unpaid_amount: 50000,
    status: 1,
    remark: '1月份对账单'
  },
  {
    id: 2,
    settlement_no: 'DZ202401002',
    supplier_id: 2,
    supplier_name: '材料供应商',
    period: '2024-01',
    settlement_amount: 500000,
    paid_amount: 500000,
    unpaid_amount: 0,
    status: 3,
    remark: '1月份对账单'
  },
  {
    id: 3,
    settlement_no: 'DZ202401003',
    supplier_id: 3,
    supplier_name: '文具批发',
    period: '2024-01',
    settlement_amount: 20000,
    paid_amount: 10000,
    unpaid_amount: 10000,
    status: 2,
    remark: '1月份对账单'
  }
])

const suppliers = ref<any[]>([])
const currentSettlement = ref<any>(null)

const formRef = ref<FormInstance>()
const payFormRef = ref<FormInstance>()

const form = reactive({
  settlement_no: '',
  supplier_id: null as unknown as number,
  period: '',
  settlement_amount: 0,
  paid_amount: 0,
  unpaid_amount: 0,
  remark: ''
})

const payForm = reactive({
  amount: 0,
  pay_date: '',
  remark: ''
})

const rules: FormRules = {
  settlement_no: [{ required: true, message: '请输入对账单号', trigger: 'blur' }],
  supplier_id: [{ required: true, message: '请选择供应商', trigger: 'change' }],
  period: [{ required: true, message: '请选择对账期间', trigger: 'change' }],
  settlement_amount: [{ required: true, message: '请输入对账金额', trigger: 'blur' }],
}

const payRules: FormRules = {
  amount: [{ required: true, message: '请输入付款金额', trigger: 'blur' }],
  pay_date: [{ required: true, message: '请选择付款日期', trigger: 'change' }],
}

const filteredSettlements = computed(() => {
  if (!searchKey.value) return settlements.value
  return settlements.value.filter(s => 
    s.settlement_no.includes(searchKey.value) || s.supplier_name.includes(searchKey.value)
  )
})

function getStatusTagType(status: number): string {
  const map: Record<number, string> = {
    1: 'warning',
    2: 'primary',
    3: 'success',
  }
  return map[status] || 'info'
}

function getStatusText(status: number): string {
  const map: Record<number, string> = {
    1: '待对账',
    2: '对账中',
    3: '已结清',
  }
  return map[status] || '未知'
}

async function loadSettlements() {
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

function openDialog(row?: SettlementItem) {
  isEdit.value = !!row
  if (row) {
    currentId.value = row.id
    form.settlement_no = row.settlement_no
    form.supplier_id = row.supplier_id
    form.period = row.period
    form.settlement_amount = row.settlement_amount
    form.paid_amount = row.paid_amount
    form.unpaid_amount = row.unpaid_amount
    form.remark = row.remark
  } else {
    currentId.value = 0
  }
  dialogVisible.value = true
}

function resetForm() {
  form.settlement_no = ''
  form.supplier_id = null as unknown as number
  form.period = ''
  form.settlement_amount = 0
  form.paid_amount = 0
  form.unpaid_amount = 0
  form.remark = ''
  formRef.value?.resetFields()
}

async function handleSubmit() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  submitLoading.value = true
  try {
    if (isEdit.value) {
      const index = settlements.value.findIndex(s => s.id === currentId.value)
      if (index > -1) {
        settlements.value[index] = { ...settlements.value[index], ...form }
      }
      ElMessage.success('修改成功')
    } else {
      settlements.value.push({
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

function viewDetail(row: SettlementItem) {
  currentSettlement.value = row
  detailVisible.value = true
}

async function updateStatus(id: number, status: number) {
  try {
    await ElMessageBox.confirm('确认对账？', '提示', { type: 'warning' })
    const index = settlements.value.findIndex(s => s.id === id)
    if (index > -1) {
      settlements.value[index].status = status
    }
    ElMessage.success('对账成功')
  } catch {
  }
}

function handlePay(row: SettlementItem) {
  currentPayId.value = row.id
  payForm.amount = row.unpaid_amount
  payForm.pay_date = getToday()
  payForm.remark = ''
  payVisible.value = true
}

async function handlePaySubmit() {
  const valid = await payFormRef.value?.validate().catch(() => false)
  if (!valid) return

  payLoading.value = true
  try {
    const index = settlements.value.findIndex(s => s.id === currentPayId.value)
    if (index > -1) {
      const newPaidAmount = settlements.value[index].paid_amount + payForm.amount
      const newUnpaidAmount = settlements.value[index].settlement_amount - newPaidAmount
      settlements.value[index].paid_amount = newPaidAmount
      settlements.value[index].unpaid_amount = Math.max(0, newUnpaidAmount)
      if (newUnpaidAmount <= 0) {
        settlements.value[index].status = 3
      }
    }
    ElMessage.success('付款成功')
    payVisible.value = false
  } catch {
  } finally {
    payLoading.value = false
  }
}

onMounted(() => {
  loadSettlements()
  loadSuppliers()
})
</script>

<style scoped>
.settlement-container {
  padding: 20px;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
</style>
