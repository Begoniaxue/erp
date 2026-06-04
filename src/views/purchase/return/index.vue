<template>
  <div class="return-container">
    <div class="toolbar">
      <el-input
        v-model="searchKey"
        placeholder="搜索退货单号/关联入库单号"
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
      <el-table-column prop="receipt_no" label="关联入库单号" width="160" />
      <el-table-column prop="supplier_name" label="供应商" width="140" />
      <el-table-column prop="return_date" label="退货日期" width="120" />
      <el-table-column prop="return_amount" label="退货金额" width="140" align="right">
        <template #default="{ row }">¥{{ row.return_amount }}</template>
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
          <el-button link type="success" v-if="row.status === 1" @click="updateStatus(row.id, 2)">审核通过</el-button>
          <el-button link type="danger" v-if="row.status === 1" @click="updateStatus(row.id, 3)">拒绝</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑退货单' : '新增退货单'"
      width="800px"
      :close-on-click-modal="false"
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="120px">
        <el-form-item label="退货单号" prop="return_no">
          <el-input v-model="form.return_no" placeholder="请输入退货单号" />
        </el-form-item>
        <el-form-item label="关联入库单号" prop="receipt_no">
          <el-select v-model="form.receipt_no" placeholder="请选择关联入库单" style="width: 100%" filterable>
            <el-option
              v-for="receipt in receipts"
              :key="receipt.id"
              :label="receipt.receipt_no"
              :value="receipt.receipt_no"
            />
          </el-select>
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
        <el-form-item label="退货日期" prop="return_date">
          <el-date-picker v-model="form.return_date" type="date" style="width: 100%" value-format="YYYY-MM-DD" />
        </el-form-item>
        <el-form-item label="退货原因" prop="reason">
          <el-input v-model="form.reason" type="textarea" :rows="2" placeholder="请输入退货原因" />
        </el-form-item>
        <el-form-item label="产品明细">
          <el-table :data="form.items" border size="small">
            <el-table-column prop="product_name" label="产品名称" />
            <el-table-column prop="specification" label="规格" width="100" />
            <el-table-column prop="unit" label="单位" width="70" align="center" />
            <el-table-column prop="quantity" label="退货数量" width="100" align="right" />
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

    <el-dialog v-model="detailVisible" title="退货单详情" width="700px">
      <el-descriptions :column="2" border v-if="currentReturn">
        <el-descriptions-item label="退货单号">{{ currentReturn.return_no }}</el-descriptions-item>
        <el-descriptions-item label="关联入库单号">{{ currentReturn.receipt_no }}</el-descriptions-item>
        <el-descriptions-item label="供应商">{{ currentReturn.supplier_name }}</el-descriptions-item>
        <el-descriptions-item label="退货日期">{{ currentReturn.return_date }}</el-descriptions-item>
        <el-descriptions-item label="退货金额">¥{{ currentReturn.return_amount }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusTagType(currentReturn.status)">{{ getStatusText(currentReturn.status) }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="退货原因" :span="2">{{ currentReturn.reason }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ currentReturn.remark }}</el-descriptions-item>
      </el-descriptions>
      <el-table :data="currentReturnItems" border size="small" style="margin-top: 20px">
        <el-table-column prop="product_name" label="产品名称" />
        <el-table-column prop="specification" label="规格" width="100" />
        <el-table-column prop="unit" label="单位" width="70" align="center" />
        <el-table-column prop="quantity" label="退货数量" width="100" align="right" />
        <el-table-column prop="unit_price" label="单价" width="100" align="right" />
        <el-table-column prop="amount" label="金额" width="100" align="right" />
      </el-table>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { Search, Plus, View, Edit } from '@element-plus/icons-vue'
import { getSupplierList } from '@/api/purchase'

interface ReturnItem {
  id: number
  return_no: string
  receipt_no: string
  supplier_id: number
  supplier_name: string
  return_date: string
  return_amount: number
  reason: string
  status: number
  remark: string
  items?: any[]
}

const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const detailVisible = ref(false)
const isEdit = ref(false)
const searchKey = ref('')
const currentId = ref(0)

const returns = ref<ReturnItem[]>([
  {
    id: 1,
    return_no: 'TH202401001',
    receipt_no: 'RK202401001',
    supplier_id: 1,
    supplier_name: '科技有限公司',
    return_date: '2024-01-21',
    return_amount: 5000,
    reason: '产品质量问题',
    status: 1,
    remark: '一台笔记本电脑有质量问题',
    items: [
      { product_name: '笔记本电脑', specification: '14寸', unit: '台', quantity: 1, unit_price: 5000, amount: 5000 }
    ]
  },
  {
    id: 2,
    return_no: 'TH202401002',
    receipt_no: 'RK202401002',
    supplier_id: 2,
    supplier_name: '材料供应商',
    return_date: '2024-01-22',
    return_amount: 40000,
    reason: '规格不符',
    status: 2,
    remark: '10吨钢材规格不符合要求',
    items: [
      { product_name: '钢材', specification: 'Q235', unit: '吨', quantity: 10, unit_price: 4000, amount: 40000 }
    ]
  },
  {
    id: 3,
    return_no: 'TH202401003',
    receipt_no: 'RK202401003',
    supplier_id: 3,
    supplier_name: '文具批发',
    return_date: '2024-01-23',
    return_amount: 2000,
    reason: '损坏',
    status: 3,
    remark: '10箱打印纸有损坏',
    items: [
      { product_name: '打印纸', specification: 'A4', unit: '箱', quantity: 10, unit_price: 200, amount: 2000 }
    ]
  }
])

const suppliers = ref<any[]>([])
const receipts = ref<any[]>([
  { id: 1, receipt_no: 'RK202401001' },
  { id: 2, receipt_no: 'RK202401002' },
  { id: 3, receipt_no: 'RK202401003' }
])
const currentReturn = ref<any>(null)
const currentReturnItems = ref<any[]>([])

const formRef = ref<FormInstance>()

const form = reactive({
  return_no: '',
  receipt_no: '',
  supplier_id: null as unknown as number,
  return_date: '',
  reason: '',
  remark: '',
  items: [] as any[]
})

const rules: FormRules = {
  return_no: [{ required: true, message: '请输入退货单号', trigger: 'blur' }],
  receipt_no: [{ required: true, message: '请选择关联入库单', trigger: 'change' }],
  supplier_id: [{ required: true, message: '请选择供应商', trigger: 'change' }],
  return_date: [{ required: true, message: '请选择退货日期', trigger: 'change' }],
  reason: [{ required: true, message: '请输入退货原因', trigger: 'blur' }],
}

const filteredReturns = computed(() => {
  if (!searchKey.value) return returns.value
  return returns.value.filter(r => 
    r.return_no.includes(searchKey.value) || r.receipt_no.includes(searchKey.value)
  )
})

function getStatusTagType(status: number): string {
  const map: Record<number, string> = {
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

function openDialog(row?: ReturnItem) {
  isEdit.value = !!row
  if (row) {
    currentId.value = row.id
    form.return_no = row.return_no
    form.receipt_no = row.receipt_no
    form.supplier_id = row.supplier_id
    form.return_date = row.return_date
    form.reason = row.reason
    form.remark = row.remark
    form.items = row.items ? [...row.items] : []
  } else {
    currentId.value = 0
  }
  dialogVisible.value = true
}

function resetForm() {
  form.return_no = ''
  form.receipt_no = ''
  form.supplier_id = null as unknown as number
  form.return_date = ''
  form.reason = ''
  form.remark = ''
  form.items = []
  formRef.value?.resetFields()
}

function addItem() {
  form.items.push({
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
    if (isEdit.value) {
      const index = returns.value.findIndex(r => r.id === currentId.value)
      if (index > -1) {
        returns.value[index] = { ...returns.value[index], ...form, return_amount: totalAmount }
      }
      ElMessage.success('修改成功')
    } else {
      returns.value.push({
        id: Date.now(),
        ...form,
        supplier_name: suppliers.value.find(s => s.id === form.supplier_id)?.supplier_name || '',
        return_amount: totalAmount,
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

function viewDetail(row: ReturnItem) {
  currentReturn.value = row
  currentReturnItems.value = row.items || []
  detailVisible.value = true
}

async function updateStatus(id: number, status: number) {
  try {
    const statusText = status === 2 ? '审核通过' : '拒绝'
    await ElMessageBox.confirm(`确认${statusText}该退货单？`, '提示', { type: 'warning' })
    const index = returns.value.findIndex(r => r.id === id)
    if (index > -1) {
      returns.value[index].status = status
    }
    ElMessage.success('状态更新成功')
  } catch {
  }
}

onMounted(() => {
  loadReturns()
  loadSuppliers()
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
