<template>
  <div class="delivery-container">
    <div class="toolbar">
      <el-input
        v-model="searchKey"
        placeholder="搜索发货单号/订单号"
        clearable
        style="width: 240px"
        :prefix-icon="Search"
        @clear="loadDeliveries"
        @keyup.enter="loadDeliveries"
      />
      <el-button type="primary" :icon="Plus" @click="openDialog()">新增发货单</el-button>
    </div>

    <el-table :data="filteredDeliveries" border stripe row-key="id" v-loading="loading">
      <el-table-column prop="delivery_no" label="发货单号" width="160" />
      <el-table-column prop="order_no" label="关联订单号" width="160" />
      <el-table-column prop="customer_name" label="客户" width="180" />
      <el-table-column prop="delivery_date" label="发货日期" width="120" />
      <el-table-column prop="delivery_quantity" label="发货数量" width="120" align="right" />
      <el-table-column prop="status" label="状态" width="120" align="center">
        <template #default="{ row }">
          <el-tag :type="getStatusTagType(row.status)">{{ getStatusText(row.status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="240" align="center" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" :icon="View" @click="viewDetail(row)">详情</el-button>
          <el-button link type="success" v-if="row.status === 1" @click="updateStatus(row.id, 2)">发货</el-button>
          <el-button link type="danger" v-if="row.status === 1" @click="updateStatus(row.id, 3)">取消</el-button>
          <el-button link type="danger" v-if="row.status === 1" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog
      v-model="dialogVisible"
      title="新增发货单"
      width="600px"
      :close-on-click-modal="false"
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="发货单号" prop="delivery_no">
          <el-input v-model="form.delivery_no" placeholder="请输入发货单号" />
        </el-form-item>
        <el-form-item label="关联订单" prop="order_id">
          <el-select v-model="form.order_id" placeholder="请选择订单" style="width: 100%">
            <el-option
              v-for="order in orders"
              :key="order.id"
              :label="order.order_no"
              :value="order.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="发货日期" prop="delivery_date">
          <el-date-picker v-model="form.delivery_date" type="date" style="width: 100%" value-format="YYYY-MM-DD" />
        </el-form-item>
        <el-form-item label="发货数量" prop="delivery_quantity">
          <el-input-number v-model="form.delivery_quantity" :min="1" controls-position="right" style="width: 100%" />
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

    <el-dialog v-model="detailVisible" title="发货单详情" width="600px">
      <el-descriptions :column="2" border v-if="currentDelivery">
        <el-descriptions-item label="发货单号">{{ currentDelivery.delivery_no }}</el-descriptions-item>
        <el-descriptions-item label="关联订单号">{{ currentDelivery.order_no }}</el-descriptions-item>
        <el-descriptions-item label="客户">{{ currentDelivery.customer_name }}</el-descriptions-item>
        <el-descriptions-item label="发货日期">{{ currentDelivery.delivery_date }}</el-descriptions-item>
        <el-descriptions-item label="发货数量">{{ currentDelivery.delivery_quantity }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusTagType(currentDelivery.status)">{{ getStatusText(currentDelivery.status) }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ currentDelivery.remark }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { Search, Plus, View } from '@element-plus/icons-vue'
import {
  getDeliveryList,
  createDelivery,
  updateDeliveryStatus,
  deleteDelivery,
  getSalesOrderList
} from '@/api/sales'

interface DeliveryItem {
  id: number
  delivery_no: string
  order_id: number
  order_no: string
  customer_name: string
  delivery_date: string
  delivery_quantity: number
  status: number
  remark: string
}

const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const detailVisible = ref(false)
const searchKey = ref('')
const currentId = ref(0)

const deliveries = ref<DeliveryItem[]>([])
const orders = ref<any[]>([])
const currentDelivery = ref<any>(null)

const formRef = ref<FormInstance>()

const form = reactive({
  delivery_no: '',
  order_id: null as unknown as number,
  delivery_date: '',
  delivery_quantity: 1,
  remark: '',
})

const rules: FormRules = {
  delivery_no: [{ required: true, message: '请输入发货单号', trigger: 'blur' }],
  order_id: [{ required: true, message: '请选择关联订单', trigger: 'change' }],
  delivery_date: [{ required: true, message: '请选择发货日期', trigger: 'change' }],
}

const filteredDeliveries = computed(() => {
  if (!searchKey.value) return deliveries.value
  return deliveries.value.filter(d => 
    d.delivery_no.includes(searchKey.value) || d.order_no.includes(searchKey.value)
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
    1: '待发货',
    2: '已发货',
    3: '已取消',
  }
  return map[status] || '未知'
}

async function loadDeliveries() {
  loading.value = true
  try {
    const res: any = await getDeliveryList()
    deliveries.value = res.data || []
  } catch {
    ElMessage.error('获取发货单列表失败')
  } finally {
    loading.value = false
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
  form.delivery_no = ''
  form.order_id = null as unknown as number
  form.delivery_date = ''
  form.delivery_quantity = 1
  form.remark = ''
  formRef.value?.resetFields()
}

async function handleSubmit() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  submitLoading.value = true
  try {
    await createDelivery({ ...form }, [])
    ElMessage.success('创建成功')
    dialogVisible.value = false
    loadDeliveries()
  } catch {
  } finally {
    submitLoading.value = false
  }
}

async function viewDetail(row: DeliveryItem) {
  currentDelivery.value = row
  detailVisible.value = true
}

async function updateStatus(id: number, status: number) {
  try {
    await ElMessageBox.confirm('确认更新状态？', '提示', { type: 'warning' })
    await updateDeliveryStatus(id, status)
    ElMessage.success('状态更新成功')
    loadDeliveries()
  } catch {
  }
}

async function handleDelete(row: DeliveryItem) {
  try {
    await ElMessageBox.confirm(`确认删除发货单「${row.delivery_no}」？`, '提示', { type: 'warning' })
    await deleteDelivery(row.id)
    ElMessage.success('删除成功')
    loadDeliveries()
  } catch {
  }
}

onMounted(() => {
  loadDeliveries()
  loadOrders()
})
</script>

<style scoped>
.delivery-container {
  padding: 20px;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
</style>
