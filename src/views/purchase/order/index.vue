<template>
  <div class="order-container">
    <div class="toolbar">
      <el-input
        v-model="searchKey"
        placeholder="搜索订单号/标题"
        clearable
        style="width: 240px"
        :prefix-icon="Search"
        @clear="loadOrders"
        @keyup.enter="loadOrders"
      />
      <el-button type="primary" :icon="Plus" @click="openDialog()">新增订单</el-button>
    </div>

    <el-table :data="filteredOrders" border stripe row-key="id" v-loading="loading">
      <el-table-column prop="order_no" label="订单号" width="160" />
      <el-table-column prop="title" label="订单标题" min-width="180" />
      <el-table-column prop="supplier_name" label="供应商" width="140" />
      <el-table-column prop="order_date" label="订单日期" width="120" />
      <el-table-column prop="total_amount" label="订单金额" width="120" align="right">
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
          <el-button link type="success" v-if="row.status === 1" @click="updateStatus(row.id, 2)">审核</el-button>
          <el-button link type="warning" v-if="row.status === 2" @click="updateStatus(row.id, 4)">入库</el-button>
          <el-button link type="danger" v-if="row.status < 3" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog
      v-model="dialogVisible"
      title="新增采购订单"
      width="800px"
      :close-on-click-modal="false"
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="订单号" prop="order_no">
          <el-input v-model="form.order_no" placeholder="请输入订单号" />
        </el-form-item>
        <el-form-item label="订单标题" prop="title">
          <el-input v-model="form.title" placeholder="请输入订单标题" />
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
        <el-form-item label="订单日期" prop="order_date">
          <el-date-picker v-model="form.order_date" type="date" style="width: 100%" value-format="YYYY-MM-DD" />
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

    <el-dialog v-model="detailVisible" title="订单详情" width="700px">
      <el-descriptions :column="2" border v-if="currentOrder">
        <el-descriptions-item label="订单号">{{ currentOrder.order_no }}</el-descriptions-item>
        <el-descriptions-item label="供应商">{{ currentOrder.supplier_name }}</el-descriptions-item>
        <el-descriptions-item label="订单日期">{{ currentOrder.order_date }}</el-descriptions-item>
        <el-descriptions-item label="订单金额">¥{{ currentOrder.total_amount }}</el-descriptions-item>
        <el-descriptions-item label="订单状态">
          <el-tag :type="getStatusTagType(currentOrder.status)">{{ getStatusText(currentOrder.status) }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="备注">{{ currentOrder.remark }}</el-descriptions-item>
      </el-descriptions>
      <el-table :data="currentOrderItems" border size="small" style="margin-top: 20px">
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
  getPurchaseOrderList,
  getPurchaseOrderById,
  createPurchaseOrder,
  updatePurchaseOrderStatus,
  deletePurchaseOrder,
  getSupplierList,
  getProductList
} from '@/api/purchase'

interface OrderItem {
  id: number
  order_no: string
  title: string
  supplier_id: number
  supplier_name: string
  order_date: string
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

const orders = ref<OrderItem[]>([])
const suppliers = ref<any[]>([])
const products = ref<any[]>([])
const currentOrder = ref<any>(null)
const currentOrderItems = ref<any[]>([])

const formRef = ref<FormInstance>()

const form = reactive({
  order_no: '',
  title: '',
  supplier_id: null as unknown as number,
  order_date: '',
  remark: '',
  items: [] as any[]
})

const rules: FormRules = {
  order_no: [{ required: true, message: '请输入订单号', trigger: 'blur' }],
  title: [{ required: true, message: '请输入订单标题', trigger: 'blur' }],
  supplier_id: [{ required: true, message: '请选择供应商', trigger: 'change' }],
  order_date: [{ required: true, message: '请选择订单日期', trigger: 'change' }],
}

const filteredOrders = computed(() => {
  if (!searchKey.value) return orders.value
  return orders.value.filter(o => 
    o.order_no.includes(searchKey.value) || o.title.includes(searchKey.value)
  )
})

function getStatusTagType(status: number): string {
  const map: Record<number, string> = {
    1: 'warning',
    2: 'primary',
    3: 'info',
    4: 'success',
    5: 'success',
    6: 'danger',
  }
  return map[status] || 'info'
}

function getStatusText(status: number): string {
  const map: Record<number, string> = {
    1: '待审核',
    2: '已下单',
    3: '部分入库',
    4: '已入库',
    5: '已完成',
    6: '已取消',
  }
  return map[status] || '未知'
}

async function loadOrders() {
  loading.value = true
  try {
    const res: any = await getPurchaseOrderList()
    orders.value = res.data || []
  } catch {
    ElMessage.error('获取订单列表失败')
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

async function loadProducts() {
  try {
    const res: any = await getProductList()
    products.value = res.data || []
  } catch {
    ElMessage.error('获取产品列表失败')
  }
}

function openDialog() {
  dialogVisible.value = true
}

function resetForm() {
  form.order_no = ''
  form.title = ''
  form.supplier_id = null as unknown as number
  form.order_date = ''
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
    await createPurchaseOrder({ ...form, total_amount: totalAmount, status: 1 }, form.items)
    ElMessage.success('创建成功')
    dialogVisible.value = false
    loadOrders()
  } catch {
  } finally {
    submitLoading.value = false
  }
}

async function viewDetail(row: OrderItem) {
  try {
    const res: any = await getPurchaseOrderById(row.id)
    currentOrder.value = row
    currentOrderItems.value = res.data?.items || []
    detailVisible.value = true
  } catch {
    ElMessage.error('获取详情失败')
  }
}

async function updateStatus(id: number, status: number) {
  try {
    await ElMessageBox.confirm('确认更新状态？', '提示', { type: 'warning' })
    await updatePurchaseOrderStatus(id, status)
    ElMessage.success('状态更新成功')
    loadOrders()
  } catch {
  }
}

async function handleDelete(row: OrderItem) {
  try {
    await ElMessageBox.confirm(`确认删除订单「${row.order_no}」？`, '提示', { type: 'warning' })
    await deletePurchaseOrder(row.id)
    ElMessage.success('删除成功')
    loadOrders()
  } catch {
  }
}

onMounted(() => {
  loadOrders()
  loadSuppliers()
  loadProducts()
})
</script>

<style scoped>
.order-container {
  padding: 20px;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
</style>
