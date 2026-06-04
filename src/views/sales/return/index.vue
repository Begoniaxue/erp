<template>
  <div class="return-container">
    <div class="toolbar">
      <el-input
        v-model="searchKey"
        placeholder="搜索退货单号/发货单号"
        clearable
        style="width: 240px"
        :prefix-icon="Search"
        @clear="loadReturns"
        @keyup.enter="loadReturns"
      />
      <el-button type="primary" :icon="Plus" @click="openDialog()">新增退货单</el-button>
    </div>

    <el-table :data="filteredReturns" border stripe row-key="id" v-loading="loading">
      <el-table-column prop="return_no" label="退货单号" width="160" />
      <el-table-column prop="delivery_no" label="关联发货单号" width="160" />
      <el-table-column prop="customer_name" label="客户" width="180" />
      <el-table-column prop="return_date" label="退货日期" width="120" />
      <el-table-column prop="return_amount" label="退货金额" width="120" align="right">
        <template #default="{ row }">¥{{ row.return_amount }}</template>
      </el-table-column>
      <el-table-column prop="status" label="状态" width="120" align="center">
        <template #default="{ row }">
          <el-tag :type="getStatusTagType(row.status)">{{ getStatusText(row.status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="240" align="center" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" :icon="View" @click="viewDetail(row)">详情</el-button>
          <el-button link type="success" v-if="row.status === 1" @click="updateStatus(row.id, 2)">确认退货</el-button>
          <el-button link type="danger" v-if="row.status === 1" @click="updateStatus(row.id, 3)">拒绝</el-button>
          <el-button link type="danger" v-if="row.status === 1" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog
      v-model="dialogVisible"
      title="新增退货单"
      width="600px"
      :close-on-click-modal="false"
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="退货单号" prop="return_no">
          <el-input v-model="form.return_no" placeholder="请输入退货单号" />
        </el-form-item>
        <el-form-item label="关联发货单" prop="delivery_id">
          <el-select v-model="form.delivery_id" placeholder="请选择发货单" style="width: 100%">
            <el-option
              v-for="delivery in deliveries"
              :key="delivery.id"
              :label="delivery.delivery_no"
              :value="delivery.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="退货日期" prop="return_date">
          <el-date-picker v-model="form.return_date" type="date" style="width: 100%" value-format="YYYY-MM-DD" />
        </el-form-item>
        <el-form-item label="退货金额" prop="return_amount">
          <el-input-number v-model="form.return_amount" :min="0" :precision="2" controls-position="right" style="width: 100%" />
        </el-form-item>
        <el-form-item label="退货原因" prop="return_reason">
          <el-input v-model="form.return_reason" type="textarea" :rows="2" placeholder="请输入退货原因" />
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

    <el-dialog v-model="detailVisible" title="退货单详情" width="600px">
      <el-descriptions :column="2" border v-if="currentReturn">
        <el-descriptions-item label="退货单号">{{ currentReturn.return_no }}</el-descriptions-item>
        <el-descriptions-item label="关联发货单号">{{ currentReturn.delivery_no }}</el-descriptions-item>
        <el-descriptions-item label="客户">{{ currentReturn.customer_name }}</el-descriptions-item>
        <el-descriptions-item label="退货日期">{{ currentReturn.return_date }}</el-descriptions-item>
        <el-descriptions-item label="退货金额">¥{{ currentReturn.return_amount }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusTagType(currentReturn.status)">{{ getStatusText(currentReturn.status) }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="退货原因" :span="2">{{ currentReturn.return_reason }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ currentReturn.remark }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { Search, Plus, View } from '@element-plus/icons-vue'
import {
  getSalesReturnList,
  createSalesReturn,
  updateSalesReturnStatus,
  deleteSalesReturn,
  getDeliveryList
} from '@/api/sales'

interface ReturnItem {
  id: number
  return_no: string
  delivery_id: number
  delivery_no: string
  customer_name: string
  return_date: string
  return_amount: number
  return_reason: string
  status: number
  remark: string
}

const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const detailVisible = ref(false)
const searchKey = ref('')
const currentId = ref(0)

const returns = ref<ReturnItem[]>([])
const deliveries = ref<any[]>([])
const currentReturn = ref<any>(null)

const formRef = ref<FormInstance>()

const form = reactive({
  return_no: '',
  delivery_id: null as unknown as number,
  return_date: '',
  return_amount: 0,
  return_reason: '',
  remark: '',
})

const rules: FormRules = {
  return_no: [{ required: true, message: '请输入退货单号', trigger: 'blur' }],
  delivery_id: [{ required: true, message: '请选择关联发货单', trigger: 'change' }],
  return_date: [{ required: true, message: '请选择退货日期', trigger: 'change' }],
  return_amount: [{ required: true, message: '请输入退货金额', trigger: 'blur' }],
}

const filteredReturns = computed(() => {
  if (!searchKey.value) return returns.value
  return returns.value.filter(r => 
    r.return_no.includes(searchKey.value) || r.delivery_no.includes(searchKey.value)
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
    2: '已退货',
    3: '已拒绝',
  }
  return map[status] || '未知'
}

async function loadReturns() {
  loading.value = true
  try {
    const res: any = await getSalesReturnList()
    returns.value = res.data || []
  } catch {
    ElMessage.error('获取退货单列表失败')
  } finally {
    loading.value = false
  }
}

async function loadDeliveries() {
  try {
    const res: any = await getDeliveryList()
    deliveries.value = res.data || []
  } catch {
    ElMessage.error('获取发货单列表失败')
  }
}

function openDialog() {
  dialogVisible.value = true
}

function resetForm() {
  form.return_no = ''
  form.delivery_id = null as unknown as number
  form.return_date = ''
  form.return_amount = 0
  form.return_reason = ''
  form.remark = ''
  formRef.value?.resetFields()
}

async function handleSubmit() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  submitLoading.value = true
  try {
    await createSalesReturn({ ...form }, [])
    ElMessage.success('创建成功')
    dialogVisible.value = false
    loadReturns()
  } catch {
  } finally {
    submitLoading.value = false
  }
}

async function viewDetail(row: ReturnItem) {
  currentReturn.value = row
  detailVisible.value = true
}

async function updateStatus(id: number, status: number) {
  try {
    await ElMessageBox.confirm('确认更新状态？', '提示', { type: 'warning' })
    await updateSalesReturnStatus(id, status)
    ElMessage.success('状态更新成功')
    loadReturns()
  } catch {
  }
}

async function handleDelete(row: ReturnItem) {
  try {
    await ElMessageBox.confirm(`确认删除退货单「${row.return_no}」？`, '提示', { type: 'warning' })
    await deleteSalesReturn(row.id)
    ElMessage.success('删除成功')
    loadReturns()
  } catch {
  }
}

onMounted(() => {
  loadReturns()
  loadDeliveries()
})
</script>

<style scoped>
.return-container {
  padding: 20px;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
</style>
