<template>
  <div class="loss-statistics-container">
    <div class="toolbar">
      <el-select v-model="searchWorkOrderNo" placeholder="选择工单" clearable style="width: 180px" @change="loadData">
        <el-option
          v-for="wo in workOrders"
          :key="wo.id"
          :label="wo.work_order_no"
          :value="wo.work_order_no"
        />
      </el-select>
      <el-input
        v-model="searchProductName"
        placeholder="搜索产品名称"
        clearable
        style="width: 180px; margin-left: 10px"
        @clear="loadData"
        @keyup.enter="loadData"
      />
      <el-input
        v-model="searchMaterialName"
        placeholder="搜索物料名称"
        clearable
        style="width: 180px; margin-left: 10px"
        @clear="loadData"
        @keyup.enter="loadData"
      />
      <el-date-picker
        v-model="dateRange"
        type="daterange"
        range-separator="至"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
        value-format="YYYY-MM-DD"
        style="width: 280px; margin-left: 10px"
        @change="loadData"
      />
      <el-button type="primary" :icon="Search" @click="loadData">查询</el-button>
      <el-button :icon="Refresh" @click="resetSearch">重置</el-button>
      <el-button type="success" :icon="Plus" @click="openDialog()">新增记录</el-button>
    </div>

    <el-row :gutter="20" class="stats-cards">
      <el-col :span="4">
        <el-card shadow="hover">
          <el-statistic title="总使用量" :value="summary.total_used" value-style="color: #409eff" />
        </el-card>
      </el-col>
      <el-col :span="4">
        <el-card shadow="hover">
          <el-statistic title="总标准量" :value="summary.total_standard" value-style="color: #67c23a" />
        </el-card>
      </el-col>
      <el-col :span="4">
        <el-card shadow="hover">
          <el-statistic title="总损耗量" :value="summary.total_loss" value-style="color: #f56c6c" />
        </el-card>
      </el-col>
      <el-col :span="4">
        <el-card shadow="hover">
          <el-statistic title="平均损耗率" :value="summary.avg_loss_rate" suffix="%" :precision="2" value-style="color: #e6a23c" />
        </el-card>
      </el-col>
      <el-col :span="4">
        <el-card shadow="hover">
          <el-statistic title="总损耗金额" :value="summary.total_loss_amount" prefix="¥" :precision="2" value-style="color: #f56c6c" />
        </el-card>
      </el-col>
      <el-col :span="4">
        <el-card shadow="hover">
          <el-statistic title="记录数" :value="summary.record_count" value-style="color: #909399" />
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="hover" style="margin-top: 20px">
      <template #header>
        <span>按物料分组统计</span>
      </template>
      <el-table :data="materialGroupData" border stripe>
        <el-table-column prop="material_name" label="物料名称" min-width="180" />
        <el-table-column prop="specification" label="规格" width="120" />
        <el-table-column prop="unit" label="单位" width="80" align="center" />
        <el-table-column prop="used_quantity" label="总使用量" width="120" align="right" />
        <el-table-column prop="standard_quantity" label="总标准量" width="120" align="right" />
        <el-table-column prop="loss_quantity" label="总损耗量" width="120" align="right">
          <template #default="{ row }">
            <span class="text-danger">{{ row.loss_quantity }}</span>
          </template>
        </el-table-column>
        <el-table-column label="损耗率" width="180" align="center">
          <template #default="{ row }">
            <el-progress
              :percentage="row.loss_rate"
              :stroke-width="10"
              :color="getLossRateColor(row.loss_rate)"
              :format="(percentage: number) => `${percentage}%`"
            />
          </template>
        </el-table-column>
        <el-table-column prop="loss_amount" label="损耗金额" width="140" align="right">
          <template #default="{ row }">
            <span class="text-danger">¥{{ row.loss_amount?.toFixed(2) }}</span>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-card shadow="hover" style="margin-top: 20px">
      <template #header>
        <span>损耗记录列表</span>
      </template>
      <el-table :data="filteredList" border stripe v-loading="loading">
        <el-table-column prop="stat_date" label="统计日期" width="120" />
        <el-table-column prop="work_order_no" label="工单号" width="140" />
        <el-table-column prop="product_name" label="产品名称" min-width="160" />
        <el-table-column prop="material_name" label="物料名称" min-width="160" />
        <el-table-column prop="specification" label="规格" width="100" />
        <el-table-column prop="unit" label="单位" width="70" align="center" />
        <el-table-column prop="used_quantity" label="使用量" width="100" align="right" />
        <el-table-column prop="standard_quantity" label="标准量" width="100" align="right" />
        <el-table-column prop="loss_quantity" label="损耗量" width="100" align="right">
          <template #default="{ row }">
            <span class="text-danger">{{ row.loss_quantity }}</span>
          </template>
        </el-table-column>
        <el-table-column label="损耗率" width="120" align="center">
          <template #default="{ row }">
            <el-tag :type="getLossRateTagType(row.loss_rate)">
              {{ row.loss_rate }}%
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="loss_amount" label="损耗金额" width="120" align="right">
          <template #default="{ row }">¥{{ row.loss_amount?.toFixed(2) }}</template>
        </el-table-column>
        <el-table-column prop="loss_reason" label="损耗原因" min-width="150" show-overflow-tooltip />
        <el-table-column label="操作" width="140" align="center" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openDialog(row)">编辑</el-button>
            <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑损耗记录' : '新增损耗记录'"
      width="700px"
      :close-on-click-modal="false"
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="统计日期" prop="stat_date">
              <el-date-picker v-model="form.stat_date" type="date" style="width: 100%" value-format="YYYY-MM-DD" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="工单号" prop="work_order_no">
              <el-select v-model="form.work_order_no" placeholder="请选择工单" style="width: 100%">
                <el-option
                  v-for="wo in workOrders"
                  :key="wo.id"
                  :label="wo.work_order_no"
                  :value="wo.work_order_no"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="产品名称" prop="product_name">
              <el-input v-model="form.product_name" placeholder="请输入产品名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="物料名称" prop="material_name">
              <el-input v-model="form.material_name" placeholder="请输入物料名称" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="规格" prop="specification">
              <el-input v-model="form.specification" placeholder="请输入规格" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="单位" prop="unit">
              <el-input v-model="form.unit" placeholder="请输入单位" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="单价" prop="unit_price">
              <el-input-number v-model="form.unit_price" :precision="2" :min="0" style="width: 100%" @change="calculateLossAmount" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="使用数量" prop="used_quantity">
              <el-input-number v-model="form.used_quantity" :precision="2" :min="0" style="width: 100%" @change="calculateLoss" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="标准数量" prop="standard_quantity">
              <el-input-number v-model="form.standard_quantity" :precision="2" :min="0" style="width: 100%" @change="calculateLoss" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="损耗数量">
              <el-input-number v-model="form.loss_quantity" :precision="2" :min="0" style="width: 100%" @change="calculateLossRateAndAmount" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="损耗率(%)">
              <el-input-number v-model="form.loss_rate" :precision="2" :min="0" disabled style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="损耗金额">
              <el-input-number v-model="form.loss_amount" :precision="2" :min="0" disabled style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="损耗原因" prop="loss_reason">
              <el-input v-model="form.loss_reason" type="textarea" :rows="2" placeholder="请输入损耗原因" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmit">确认</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, onMounted } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { Search, Refresh, Plus } from '@element-plus/icons-vue'
import {
  getLossStatisticsList,
  getLossStatisticsSummary,
  getLossMaterialGroup,
  createLossStatistics,
  updateLossStatistics,
  deleteLossStatistics,
  getWorkOrderList
} from '@/api/manufacturing'

interface LossItem {
  id: number
  stat_date: string
  work_order_no: string
  product_name: string
  material_name: string
  specification: string
  unit: string
  used_quantity: number
  standard_quantity: number
  loss_quantity: number
  loss_rate: number
  loss_amount: number
  unit_price: number
  loss_reason: string
}

interface SummaryData {
  total_used: number
  total_standard: number
  total_loss: number
  avg_loss_rate: number
  total_loss_amount: number
  record_count: number
}

interface MaterialGroupItem {
  material_name: string
  specification: string
  unit: string
  used_quantity: number
  standard_quantity: number
  loss_quantity: number
  loss_rate: number
  loss_amount: number
}

const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)
const currentId = ref(0)

const searchWorkOrderNo = ref('')
const searchProductName = ref('')
const searchMaterialName = ref('')
const dateRange = ref<string[]>([])

const lossList = ref<LossItem[]>([])
const workOrders = ref<any[]>([])
const materialGroupData = ref<MaterialGroupItem[]>([])

const summary = reactive<SummaryData>({
  total_used: 0,
  total_standard: 0,
  total_loss: 0,
  avg_loss_rate: 0,
  total_loss_amount: 0,
  record_count: 0
})

const formRef = ref<FormInstance>()

const form = reactive({
  stat_date: '',
  work_order_no: '',
  product_name: '',
  material_name: '',
  specification: '',
  unit: '',
  used_quantity: 0,
  standard_quantity: 0,
  loss_quantity: 0,
  loss_rate: 0,
  loss_amount: 0,
  unit_price: 0,
  loss_reason: ''
})

const rules: FormRules = {
  stat_date: [{ required: true, message: '请选择统计日期', trigger: 'change' }],
  work_order_no: [{ required: true, message: '请选择工单', trigger: 'change' }],
  product_name: [{ required: true, message: '请输入产品名称', trigger: 'blur' }],
  material_name: [{ required: true, message: '请输入物料名称', trigger: 'blur' }],
  specification: [{ required: true, message: '请输入规格', trigger: 'blur' }],
  unit: [{ required: true, message: '请输入单位', trigger: 'blur' }],
  used_quantity: [{ required: true, message: '请输入使用数量', trigger: 'blur' }],
  standard_quantity: [{ required: true, message: '请输入标准数量', trigger: 'blur' }],
  unit_price: [{ required: true, message: '请输入单价', trigger: 'blur' }],
  loss_reason: [{ required: true, message: '请输入损耗原因', trigger: 'blur' }]
}

const mockLossData: LossItem[] = [
  {
    id: 1,
    stat_date: '2024-01-15',
    work_order_no: 'WO202401001',
    product_name: '笔记本电脑-A款',
    material_name: 'PCB主板',
    specification: '15.6寸',
    unit: '块',
    used_quantity: 105,
    standard_quantity: 100,
    loss_quantity: 5,
    loss_rate: 4.76,
    loss_amount: 500,
    unit_price: 100,
    loss_reason: 'SMT贴片不良'
  },
  {
    id: 2,
    stat_date: '2024-01-15',
    work_order_no: 'WO202401001',
    product_name: '笔记本电脑-A款',
    material_name: '内存条',
    specification: '8G DDR4',
    unit: '条',
    used_quantity: 102,
    standard_quantity: 100,
    loss_quantity: 2,
    loss_rate: 1.96,
    loss_amount: 120,
    unit_price: 60,
    loss_reason: '运输过程损坏'
  },
  {
    id: 3,
    stat_date: '2024-01-16',
    work_order_no: 'WO202401002',
    product_name: '无线鼠标',
    material_name: '外壳塑料',
    specification: 'ABS材质',
    unit: '个',
    used_quantity: 520,
    standard_quantity: 500,
    loss_quantity: 20,
    loss_rate: 3.85,
    loss_amount: 200,
    unit_price: 10,
    loss_reason: '注塑成型不良'
  },
  {
    id: 4,
    stat_date: '2024-01-17',
    work_order_no: 'WO202401003',
    product_name: '机械键盘',
    material_name: 'PCB板',
    specification: '104键',
    unit: '块',
    used_quantity: 210,
    standard_quantity: 200,
    loss_quantity: 10,
    loss_rate: 4.76,
    loss_amount: 800,
    unit_price: 80,
    loss_reason: '焊接短路'
  },
  {
    id: 5,
    stat_date: '2024-01-18',
    work_order_no: 'WO202401005',
    product_name: '耳机-B款',
    material_name: '喇叭单元',
    specification: '40mm',
    unit: '个',
    used_quantity: 315,
    standard_quantity: 300,
    loss_quantity: 15,
    loss_rate: 4.76,
    loss_amount: 450,
    unit_price: 30,
    loss_reason: '音质测试不合格'
  },
  {
    id: 6,
    stat_date: '2024-01-18',
    work_order_no: 'WO202401001',
    product_name: '笔记本电脑-A款',
    material_name: '显示屏',
    specification: '15.6寸IPS',
    unit: '块',
    used_quantity: 103,
    standard_quantity: 100,
    loss_quantity: 3,
    loss_rate: 2.91,
    loss_amount: 900,
    unit_price: 300,
    loss_reason: '屏幕亮点'
  }
]

const filteredList = computed(() => {
  let result = lossList.value
  if (searchWorkOrderNo.value) {
    result = result.filter(item => item.work_order_no === searchWorkOrderNo.value)
  }
  if (searchProductName.value) {
    const keyword = searchProductName.value.toLowerCase()
    result = result.filter(item => item.product_name.toLowerCase().includes(keyword))
  }
  if (searchMaterialName.value) {
    const keyword = searchMaterialName.value.toLowerCase()
    result = result.filter(item => item.material_name.toLowerCase().includes(keyword))
  }
  if (dateRange.value && dateRange.value.length === 2) {
    const [start, end] = dateRange.value
    result = result.filter(item => item.stat_date >= start && item.stat_date <= end)
  }
  return result
})

function getLossRateColor(rate: number): string {
  if (rate >= 5) return '#f56c6c'
  if (rate >= 3) return '#e6a23c'
  if (rate >= 1) return '#409eff'
  return '#67c23a'
}

function getLossRateTagType(rate: number): 'primary' | 'success' | 'warning' | 'info' | 'danger' {
  if (rate >= 5) return 'danger'
  if (rate >= 3) return 'warning'
  if (rate >= 1) return 'primary'
  return 'success'
}

function calculateLoss() {
  form.loss_quantity = Math.max(0, form.used_quantity - form.standard_quantity)
  calculateLossRateAndAmount()
}

function calculateLossRateAndAmount() {
  if (form.used_quantity > 0) {
    form.loss_rate = Math.round((form.loss_quantity / form.used_quantity) * 10000) / 100
  } else {
    form.loss_rate = 0
  }
  form.loss_amount = Math.round(form.loss_quantity * form.unit_price * 100) / 100
}

function calculateLossAmount() {
  form.loss_amount = Math.round(form.loss_quantity * form.unit_price * 100) / 100
}

function openDialog(row?: LossItem) {
  if (row) {
    isEdit.value = true
    currentId.value = row.id
    Object.assign(form, {
      stat_date: row.stat_date,
      work_order_no: row.work_order_no,
      product_name: row.product_name,
      material_name: row.material_name,
      specification: row.specification,
      unit: row.unit,
      used_quantity: row.used_quantity,
      standard_quantity: row.standard_quantity,
      loss_quantity: row.loss_quantity,
      loss_rate: row.loss_rate,
      loss_amount: row.loss_amount,
      unit_price: row.unit_price,
      loss_reason: row.loss_reason
    })
  } else {
    isEdit.value = false
    currentId.value = 0
  }
  dialogVisible.value = true
}

function resetForm() {
  Object.assign(form, {
    stat_date: '',
    work_order_no: '',
    product_name: '',
    material_name: '',
    specification: '',
    unit: '',
    used_quantity: 0,
    standard_quantity: 0,
    loss_quantity: 0,
    loss_rate: 0,
    loss_amount: 0,
    unit_price: 0,
    loss_reason: ''
  })
  formRef.value?.resetFields()
}

async function handleSubmit() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  submitLoading.value = true
  try {
    const data = { ...form }

    if (isEdit.value) {
      await updateLossStatistics(currentId.value, data)
      ElMessage.success('更新成功')
    } else {
      await createLossStatistics(data)
      ElMessage.success('创建成功')
    }
    dialogVisible.value = false
    loadData()
    loadSummary()
    loadMaterialGroup()
  } catch {
  } finally {
    submitLoading.value = false
  }
}

async function handleDelete(row: LossItem) {
  try {
    await ElMessageBox.confirm(`确认删除记录「${row.material_name} - ${row.loss_quantity}${row.unit}」？`, '提示', { type: 'warning' })
    await deleteLossStatistics(row.id)
    ElMessage.success('删除成功')
    loadData()
    loadSummary()
    loadMaterialGroup()
  } catch {
  }
}

function resetSearch() {
  searchWorkOrderNo.value = ''
  searchProductName.value = ''
  searchMaterialName.value = ''
  dateRange.value = []
  loadData()
}

async function loadWorkOrders() {
  try {
    const res: any = await getWorkOrderList()
    workOrders.value = res.data || [
      { id: 1, work_order_no: 'WO202401001' },
      { id: 2, work_order_no: 'WO202401002' },
      { id: 3, work_order_no: 'WO202401003' },
      { id: 4, work_order_no: 'WO202401004' },
      { id: 5, work_order_no: 'WO202401005' }
    ]
  } catch {
    workOrders.value = [
      { id: 1, work_order_no: 'WO202401001' },
      { id: 2, work_order_no: 'WO202401002' },
      { id: 3, work_order_no: 'WO202401003' },
      { id: 4, work_order_no: 'WO202401004' },
      { id: 5, work_order_no: 'WO202401005' }
    ]
  }
}

async function loadSummary() {
  try {
    const params: any = {}
    if (searchWorkOrderNo.value) params.work_order_no = searchWorkOrderNo.value
    if (searchProductName.value) params.product_name = searchProductName.value
    if (searchMaterialName.value) params.material_name = searchMaterialName.value
    if (dateRange.value && dateRange.value.length === 2) {
      params.start_date = dateRange.value[0]
      params.end_date = dateRange.value[1]
    }
    const res: any = await getLossStatisticsSummary(params)
    if (res.data) {
      Object.assign(summary, res.data)
    } else {
      calculateMockSummary()
    }
  } catch {
    calculateMockSummary()
  }
}

async function loadMaterialGroup() {
  try {
    const params: any = {}
    if (searchWorkOrderNo.value) params.work_order_no = searchWorkOrderNo.value
    if (searchProductName.value) params.product_name = searchProductName.value
    if (dateRange.value && dateRange.value.length === 2) {
      params.start_date = dateRange.value[0]
      params.end_date = dateRange.value[1]
    }
    const res: any = await getLossMaterialGroup(params)
    if (res.data && res.data.length > 0) {
      materialGroupData.value = res.data
    } else {
      calculateMockMaterialGroup()
    }
  } catch {
    calculateMockMaterialGroup()
  }
}

function calculateMockSummary() {
  const data = filteredList.value
  summary.total_used = data.reduce((sum, item) => sum + item.used_quantity, 0)
  summary.total_standard = data.reduce((sum, item) => sum + item.standard_quantity, 0)
  summary.total_loss = data.reduce((sum, item) => sum + item.loss_quantity, 0)
  summary.avg_loss_rate = summary.total_used > 0
    ? Math.round((summary.total_loss / summary.total_used) * 10000) / 100
    : 0
  summary.total_loss_amount = Math.round(data.reduce((sum, item) => sum + item.loss_amount, 0) * 100) / 100
  summary.record_count = data.length
}

function calculateMockMaterialGroup() {
  const data = filteredList.value
  const groupMap = new Map<string, MaterialGroupItem>()

  data.forEach(item => {
    const key = `${item.material_name}-${item.specification}`
    if (!groupMap.has(key)) {
      groupMap.set(key, {
        material_name: item.material_name,
        specification: item.specification,
        unit: item.unit,
        used_quantity: 0,
        standard_quantity: 0,
        loss_quantity: 0,
        loss_rate: 0,
        loss_amount: 0
      })
    }
    const group = groupMap.get(key)!
    group.used_quantity += item.used_quantity
    group.standard_quantity += item.standard_quantity
    group.loss_quantity += item.loss_quantity
    group.loss_amount += item.loss_amount
  })

  materialGroupData.value = Array.from(groupMap.values()).map(group => ({
    ...group,
    loss_rate: group.used_quantity > 0
      ? Math.round((group.loss_quantity / group.used_quantity) * 10000) / 100
      : 0
  }))
}

async function loadData() {
  loading.value = true
  try {
    const params: any = {}
    if (searchWorkOrderNo.value) params.work_order_no = searchWorkOrderNo.value
    if (searchProductName.value) params.product_name = searchProductName.value
    if (searchMaterialName.value) params.material_name = searchMaterialName.value
    if (dateRange.value && dateRange.value.length === 2) {
      params.start_date = dateRange.value[0]
      params.end_date = dateRange.value[1]
    }
    const res: any = await getLossStatisticsList(params)
    lossList.value = res.data || mockLossData
  } catch {
    lossList.value = mockLossData
  } finally {
    loading.value = false
  }
}

watch(filteredList, () => {
  calculateMockSummary()
  calculateMockMaterialGroup()
})

onMounted(() => {
  loadWorkOrders()
  loadData()
  loadSummary()
  loadMaterialGroup()
})
</script>

<style scoped>
.loss-statistics-container {
  padding: 20px;
}

.toolbar {
  display: flex;
  justify-content: flex-start;
  align-items: center;
  margin-bottom: 20px;
  flex-wrap: wrap;
  gap: 10px;
}

.stats-cards {
  margin-bottom: 20px;
}

.text-danger {
  color: #f56c6c;
  font-weight: bold;
}
</style>
