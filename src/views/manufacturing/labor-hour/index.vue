<template>
  <div class="labor-hour-container">
    <div class="toolbar">
      <el-select v-model="searchWorkOrderNo" placeholder="选择工单" clearable style="width: 180px" @change="loadData">
        <el-option
          v-for="wo in workOrders"
          :key="wo.id"
          :label="wo.work_order_no"
          :value="wo.work_order_no"
        />
      </el-select>
      <el-select v-model="searchProcessId" placeholder="选择工序" clearable style="width: 160px; margin-left: 10px" @change="loadData">
        <el-option
          v-for="p in processes"
          :key="p.id"
          :label="p.process_name"
          :value="p.id"
        />
      </el-select>
      <el-select v-model="searchWorkcenterId" placeholder="选择工作中心" clearable style="width: 160px; margin-left: 10px" @change="loadData">
        <el-option
          v-for="wc in workcenters"
          :key="wc.id"
          :label="wc.workcenter_name"
          :value="wc.id"
        />
      </el-select>
      <el-select v-model="searchOperatorId" placeholder="选择操作人员" clearable style="width: 160px; margin-left: 10px" @change="loadData">
        <el-option
          v-for="op in operators"
          :key="op.id"
          :label="op.operator_name"
          :value="op.id"
        />
      </el-select>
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
      <el-col :span="6">
        <el-card shadow="hover">
          <el-statistic title="总工时" :value="statistics.total_hours" suffix="小时" value-style="color: #409eff" />
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <el-statistic title="加班工时" :value="statistics.overtime_hours" suffix="小时" value-style="color: #f56c6c" />
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <el-statistic title="总投入量" :value="statistics.total_input" value-style="color: #67c23a" />
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <el-statistic title="总成本" :value="statistics.total_cost" prefix="¥" :precision="2" value-style="color: #e6a23c" />
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="12">
        <el-card shadow="hover">
          <template #header>
            <span>按人员统计</span>
          </template>
          <el-table :data="statisticsByOperator" border stripe size="small">
            <el-table-column prop="operator_name" label="操作人员" min-width="120" />
            <el-table-column prop="work_hours" label="工时" width="100" align="right" />
            <el-table-column prop="overtime_hours" label="加班" width="100" align="right" />
            <el-table-column prop="good_quantity" label="良品数" width="100" align="right" />
          </el-table>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card shadow="hover">
          <template #header>
            <span>按工作中心统计</span>
          </template>
          <el-table :data="statisticsByWorkcenter" border stripe size="small">
            <el-table-column prop="workcenter_name" label="工作中心" min-width="120" />
            <el-table-column prop="work_hours" label="工时" width="100" align="right" />
            <el-table-column prop="cost" label="成本(¥)" width="120" align="right" />
            <el-table-column prop="good_quantity" label="良品数" width="100" align="right" />
          </el-table>
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="hover" style="margin-top: 20px">
      <template #header>
        <span>工时记录列表</span>
      </template>
      <el-table :data="filteredList" border stripe v-loading="loading">
        <el-table-column prop="work_order_no" label="工单号" width="140" />
        <el-table-column prop="process_name" label="工序" width="120" />
        <el-table-column prop="workcenter_name" label="工作中心" width="120" />
        <el-table-column prop="operator_name" label="操作人员" width="100" />
        <el-table-column prop="work_date" label="工作日期" width="110" />
        <el-table-column prop="start_time" label="开始时间" width="90" />
        <el-table-column prop="end_time" label="结束时间" width="90" />
        <el-table-column prop="work_hour" label="工时(h)" width="90" align="right" />
        <el-table-column prop="overtime_hour" label="加班(h)" width="90" align="right" />
        <el-table-column prop="input_quantity" label="投入量" width="90" align="right" />
        <el-table-column prop="good_quantity" label="良品数" width="90" align="right" />
        <el-table-column prop="bad_quantity" label="不良数" width="90" align="right">
          <template #default="{ row }">
            <span v-if="row.bad_quantity > 0" class="text-danger">{{ row.bad_quantity }}</span>
            <span v-else>{{ row.bad_quantity }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="cost" label="成本" width="110" align="right">
          <template #default="{ row }">¥{{ row.cost?.toFixed(2) }}</template>
        </el-table-column>
        <el-table-column prop="remark" label="备注" min-width="120" show-overflow-tooltip />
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
      :title="isEdit ? '编辑工时记录' : '新增工时记录'"
      width="700px"
      :close-on-click-modal="false"
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-row :gutter="20">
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
            <el-form-item label="工序" prop="process_id">
              <el-select v-model="form.process_id" placeholder="请选择工序" style="width: 100%">
                <el-option
                  v-for="p in processes"
                  :key="p.id"
                  :label="p.process_name"
                  :value="p.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="工作中心" prop="workcenter_id">
              <el-select v-model="form.workcenter_id" placeholder="请选择工作中心" style="width: 100%">
                <el-option
                  v-for="wc in workcenters"
                  :key="wc.id"
                  :label="wc.workcenter_name"
                  :value="wc.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="操作人员" prop="operator_id">
              <el-select v-model="form.operator_id" placeholder="请选择操作人员" style="width: 100%">
                <el-option
                  v-for="op in operators"
                  :key="op.id"
                  :label="op.operator_name"
                  :value="op.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="工作日期" prop="work_date">
              <el-date-picker v-model="form.work_date" type="date" style="width: 100%" value-format="YYYY-MM-DD" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="开始时间" prop="start_time">
              <el-time-picker v-model="form.start_time" format="HH:mm" value-format="HH:mm" style="width: 100%" @change="calculateHours" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="结束时间" prop="end_time">
              <el-time-picker v-model="form.end_time" format="HH:mm" value-format="HH:mm" style="width: 100%" @change="calculateHours" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="工时">
              <el-input-number v-model="form.work_hour" :precision="2" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="加班工时">
              <el-input-number v-model="form.overtime_hour" :precision="2" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="投入数量" prop="input_quantity">
              <el-input-number v-model="form.input_quantity" :min="0" style="width: 100%" @change="calculateBadQuantity" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="良品数量" prop="good_quantity">
              <el-input-number v-model="form.good_quantity" :min="0" style="width: 100%" @change="calculateBadQuantity" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="不良数量">
              <el-input-number v-model="form.bad_quantity" :min="0" disabled style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="成本">
              <el-input-number v-model="form.cost" :precision="2" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="备注" prop="remark">
              <el-input v-model="form.remark" type="textarea" :rows="2" />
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
  getLaborHourList,
  getLaborHourById,
  getLaborHourStatistics,
  createLaborHour,
  updateLaborHour,
  deleteLaborHour,
  getWorkOrderList,
  getProcessList,
  getWorkcenterList,
  getOperatorList
} from '@/api/manufacturing'

interface LaborHourItem {
  id: number
  work_order_no: string
  process_id: number
  process_name: string
  workcenter_id: number
  workcenter_name: string
  operator_id: number
  operator_name: string
  work_date: string
  start_time: string
  end_time: string
  work_hour: number
  overtime_hour: number
  input_quantity: number
  good_quantity: number
  bad_quantity: number
  cost: number
  remark: string
}

interface StatisticsData {
  total_hours: number
  overtime_hours: number
  total_input: number
  total_cost: number
}

interface OperatorStat {
  operator_name: string
  work_hours: number
  overtime_hours: number
  good_quantity: number
}

interface WorkcenterStat {
  workcenter_name: string
  work_hours: number
  cost: number
  good_quantity: number
}

const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)
const currentId = ref(0)

const searchWorkOrderNo = ref('')
const searchProcessId = ref<number | null>(null)
const searchWorkcenterId = ref<number | null>(null)
const searchOperatorId = ref<number | null>(null)
const dateRange = ref<string[]>([])

const laborHourList = ref<LaborHourItem[]>([])
const workOrders = ref<any[]>([])
const processes = ref<any[]>([])
const workcenters = ref<any[]>([])
const operators = ref<any[]>([])

const statistics = reactive<StatisticsData>({
  total_hours: 0,
  overtime_hours: 0,
  total_input: 0,
  total_cost: 0
})

const statisticsByOperator = ref<OperatorStat[]>([])
const statisticsByWorkcenter = ref<WorkcenterStat[]>([])

const formRef = ref<FormInstance>()

const form = reactive({
  work_order_no: '',
  process_id: null as unknown as number,
  workcenter_id: null as unknown as number,
  operator_id: null as unknown as number,
  work_date: '',
  start_time: '',
  end_time: '',
  work_hour: 0,
  overtime_hour: 0,
  input_quantity: 0,
  good_quantity: 0,
  bad_quantity: 0,
  cost: 0,
  remark: ''
})

const rules: FormRules = {
  work_order_no: [{ required: true, message: '请选择工单', trigger: 'change' }],
  process_id: [{ required: true, message: '请选择工序', trigger: 'change' }],
  workcenter_id: [{ required: true, message: '请选择工作中心', trigger: 'change' }],
  operator_id: [{ required: true, message: '请选择操作人员', trigger: 'change' }],
  work_date: [{ required: true, message: '请选择工作日期', trigger: 'change' }],
  start_time: [{ required: true, message: '请选择开始时间', trigger: 'change' }],
  end_time: [{ required: true, message: '请选择结束时间', trigger: 'change' }],
  input_quantity: [{ required: true, message: '请输入投入数量', trigger: 'blur' }],
  good_quantity: [{ required: true, message: '请输入良品数量', trigger: 'blur' }]
}

const mockLaborHourData: LaborHourItem[] = [
  {
    id: 1,
    work_order_no: 'WO202401001',
    process_id: 1,
    process_name: 'SMT贴片',
    workcenter_id: 1,
    workcenter_name: 'SMT车间',
    operator_id: 1,
    operator_name: '张三',
    work_date: '2024-01-15',
    start_time: '08:00',
    end_time: '17:00',
    work_hour: 8,
    overtime_hour: 1,
    input_quantity: 120,
    good_quantity: 118,
    bad_quantity: 2,
    cost: 288,
    remark: '正常生产'
  },
  {
    id: 2,
    work_order_no: 'WO202401001',
    process_id: 2,
    process_name: '插件焊接',
    workcenter_id: 2,
    workcenter_name: '插件车间',
    operator_id: 2,
    operator_name: '李四',
    work_date: '2024-01-16',
    start_time: '08:00',
    end_time: '17:00',
    work_hour: 8,
    overtime_hour: 0,
    input_quantity: 118,
    good_quantity: 115,
    bad_quantity: 3,
    cost: 240,
    remark: '正常生产'
  },
  {
    id: 3,
    work_order_no: 'WO202401002',
    process_id: 1,
    process_name: 'SMT贴片',
    workcenter_id: 1,
    workcenter_name: 'SMT车间',
    operator_id: 3,
    operator_name: '王五',
    work_date: '2024-01-15',
    start_time: '08:00',
    end_time: '18:00',
    work_hour: 8,
    overtime_hour: 2,
    input_quantity: 500,
    good_quantity: 498,
    bad_quantity: 2,
    cost: 384,
    remark: '加班赶货'
  },
  {
    id: 4,
    work_order_no: 'WO202401003',
    process_id: 3,
    process_name: '组装测试',
    workcenter_id: 3,
    workcenter_name: '组装车间',
    operator_id: 1,
    operator_name: '张三',
    work_date: '2024-01-18',
    start_time: '08:00',
    end_time: '17:00',
    work_hour: 8,
    overtime_hour: 0,
    input_quantity: 60,
    good_quantity: 60,
    bad_quantity: 0,
    cost: 240,
    remark: '全检通过'
  },
  {
    id: 5,
    work_order_no: 'WO202401005',
    process_id: 2,
    process_name: '插件焊接',
    workcenter_id: 2,
    workcenter_name: '插件车间',
    operator_id: 4,
    operator_name: '赵六',
    work_date: '2024-01-17',
    start_time: '08:00',
    end_time: '17:00',
    work_hour: 8,
    overtime_hour: 1,
    input_quantity: 300,
    good_quantity: 295,
    bad_quantity: 5,
    cost: 288,
    remark: '部分返工'
  }
]

const filteredList = computed(() => {
  let result = laborHourList.value
  if (searchWorkOrderNo.value) {
    result = result.filter(item => item.work_order_no === searchWorkOrderNo.value)
  }
  if (searchProcessId.value) {
    result = result.filter(item => item.process_id === searchProcessId.value)
  }
  if (searchWorkcenterId.value) {
    result = result.filter(item => item.workcenter_id === searchWorkcenterId.value)
  }
  if (searchOperatorId.value) {
    result = result.filter(item => item.operator_id === searchOperatorId.value)
  }
  if (dateRange.value && dateRange.value.length === 2) {
    const [start, end] = dateRange.value
    result = result.filter(item => item.work_date >= start && item.work_date <= end)
  }
  return result
})

function calculateHours() {
  if (form.start_time && form.end_time) {
    const [startH, startM] = form.start_time.split(':').map(Number)
    const [endH, endM] = form.end_time.split(':').map(Number)
    let totalMinutes = (endH * 60 + endM) - (startH * 60 + startM)
    if (totalMinutes < 0) totalMinutes += 24 * 60
    const totalHours = totalMinutes / 60
    const normalHours = Math.min(totalHours, 8)
    const overtimeHours = Math.max(0, totalHours - 8)
    form.work_hour = Math.round(normalHours * 100) / 100
    form.overtime_hour = Math.round(overtimeHours * 100) / 100
  }
}

function calculateBadQuantity() {
  form.bad_quantity = Math.max(0, form.input_quantity - form.good_quantity)
}

function openDialog(row?: LaborHourItem) {
  if (row) {
    isEdit.value = true
    currentId.value = row.id
    Object.assign(form, {
      work_order_no: row.work_order_no,
      process_id: row.process_id,
      workcenter_id: row.workcenter_id,
      operator_id: row.operator_id,
      work_date: row.work_date,
      start_time: row.start_time,
      end_time: row.end_time,
      work_hour: row.work_hour,
      overtime_hour: row.overtime_hour,
      input_quantity: row.input_quantity,
      good_quantity: row.good_quantity,
      bad_quantity: row.bad_quantity,
      cost: row.cost,
      remark: row.remark
    })
  } else {
    isEdit.value = false
    currentId.value = 0
  }
  dialogVisible.value = true
}

function resetForm() {
  Object.assign(form, {
    work_order_no: '',
    process_id: null as unknown as number,
    workcenter_id: null as unknown as number,
    operator_id: null as unknown as number,
    work_date: '',
    start_time: '',
    end_time: '',
    work_hour: 0,
    overtime_hour: 0,
    input_quantity: 0,
    good_quantity: 0,
    bad_quantity: 0,
    cost: 0,
    remark: ''
  })
  formRef.value?.resetFields()
}

async function handleSubmit() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  submitLoading.value = true
  try {
    const process = processes.value.find(p => p.id === form.process_id)
    const workcenter = workcenters.value.find(wc => wc.id === form.workcenter_id)
    const operator = operators.value.find(op => op.id === form.operator_id)

    const data = {
      ...form,
      process_name: process?.process_name || '',
      workcenter_name: workcenter?.workcenter_name || '',
      operator_name: operator?.operator_name || ''
    }

    if (isEdit.value) {
      await updateLaborHour(currentId.value, data)
      ElMessage.success('更新成功')
    } else {
      await createLaborHour(data)
      ElMessage.success('创建成功')
    }
    dialogVisible.value = false
    loadData()
    loadStatistics()
  } catch {
  } finally {
    submitLoading.value = false
  }
}

async function handleDelete(row: LaborHourItem) {
  try {
    await ElMessageBox.confirm(`确认删除记录「${row.work_order_no} - ${row.operator_name}」？`, '提示', { type: 'warning' })
    await deleteLaborHour(row.id)
    ElMessage.success('删除成功')
    loadData()
    loadStatistics()
  } catch {
  }
}

function resetSearch() {
  searchWorkOrderNo.value = ''
  searchProcessId.value = null
  searchWorkcenterId.value = null
  searchOperatorId.value = null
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

async function loadProcesses() {
  try {
    const res: any = await getProcessList()
    processes.value = res.data || [
      { id: 1, process_name: 'SMT贴片' },
      { id: 2, process_name: '插件焊接' },
      { id: 3, process_name: '组装测试' },
      { id: 4, process_name: '包装入库' }
    ]
  } catch {
    processes.value = [
      { id: 1, process_name: 'SMT贴片' },
      { id: 2, process_name: '插件焊接' },
      { id: 3, process_name: '组装测试' },
      { id: 4, process_name: '包装入库' }
    ]
  }
}

async function loadWorkcenters() {
  try {
    const res: any = await getWorkcenterList()
    workcenters.value = res.data || [
      { id: 1, workcenter_name: 'SMT车间' },
      { id: 2, workcenter_name: '插件车间' },
      { id: 3, workcenter_name: '组装车间' },
      { id: 4, workcenter_name: '包装车间' }
    ]
  } catch {
    workcenters.value = [
      { id: 1, workcenter_name: 'SMT车间' },
      { id: 2, workcenter_name: '插件车间' },
      { id: 3, workcenter_name: '组装车间' },
      { id: 4, workcenter_name: '包装车间' }
    ]
  }
}

async function loadOperators() {
  try {
    const res: any = await getOperatorList()
    operators.value = res.data || [
      { id: 1, operator_name: '张三' },
      { id: 2, operator_name: '李四' },
      { id: 3, operator_name: '王五' },
      { id: 4, operator_name: '赵六' },
      { id: 5, operator_name: '钱七' }
    ]
  } catch {
    operators.value = [
      { id: 1, operator_name: '张三' },
      { id: 2, operator_name: '李四' },
      { id: 3, operator_name: '王五' },
      { id: 4, operator_name: '赵六' },
      { id: 5, operator_name: '钱七' }
    ]
  }
}

async function loadStatistics() {
  try {
    const params: any = {}
    if (dateRange.value && dateRange.value.length === 2) {
      params.start_date = dateRange.value[0]
      params.end_date = dateRange.value[1]
    }
    const res: any = await getLaborHourStatistics(params)
    if (res.data) {
      Object.assign(statistics, res.data.summary || {})
      statisticsByOperator.value = res.data.by_operator || []
      statisticsByWorkcenter.value = res.data.by_workcenter || []
    } else {
      calculateMockStatistics()
    }
  } catch {
    calculateMockStatistics()
  }
}

function calculateMockStatistics() {
  const data = filteredList.value
  statistics.total_hours = Math.round(data.reduce((sum, item) => sum + item.work_hour, 0) * 100) / 100
  statistics.overtime_hours = Math.round(data.reduce((sum, item) => sum + item.overtime_hour, 0) * 100) / 100
  statistics.total_input = data.reduce((sum, item) => sum + item.input_quantity, 0)
  statistics.total_cost = Math.round(data.reduce((sum, item) => sum + item.cost, 0) * 100) / 100

  const operatorMap = new Map<string, OperatorStat>()
  data.forEach(item => {
    if (!operatorMap.has(item.operator_name)) {
      operatorMap.set(item.operator_name, {
        operator_name: item.operator_name,
        work_hours: 0,
        overtime_hours: 0,
        good_quantity: 0
      })
    }
    const stat = operatorMap.get(item.operator_name)!
    stat.work_hours += item.work_hour
    stat.overtime_hours += item.overtime_hour
    stat.good_quantity += item.good_quantity
  })
  statisticsByOperator.value = Array.from(operatorMap.values())

  const workcenterMap = new Map<string, WorkcenterStat>()
  data.forEach(item => {
    if (!workcenterMap.has(item.workcenter_name)) {
      workcenterMap.set(item.workcenter_name, {
        workcenter_name: item.workcenter_name,
        work_hours: 0,
        cost: 0,
        good_quantity: 0
      })
    }
    const stat = workcenterMap.get(item.workcenter_name)!
    stat.work_hours += item.work_hour
    stat.cost += item.cost
    stat.good_quantity += item.good_quantity
  })
  statisticsByWorkcenter.value = Array.from(workcenterMap.values())
}

async function loadData() {
  loading.value = true
  try {
    const params: any = {}
    if (searchWorkOrderNo.value) params.work_order_no = searchWorkOrderNo.value
    if (searchProcessId.value) params.process_id = searchProcessId.value
    if (searchWorkcenterId.value) params.workcenter_id = searchWorkcenterId.value
    if (searchOperatorId.value) params.operator_id = searchOperatorId.value
    if (dateRange.value && dateRange.value.length === 2) {
      params.start_date = dateRange.value[0]
      params.end_date = dateRange.value[1]
    }
    const res: any = await getLaborHourList(params)
    laborHourList.value = res.data || mockLaborHourData
  } catch {
    laborHourList.value = mockLaborHourData
  } finally {
    loading.value = false
  }
}

watch(filteredList, () => {
  calculateMockStatistics()
}, { immediate: false })

onMounted(() => {
  loadWorkOrders()
  loadProcesses()
  loadWorkcenters()
  loadOperators()
  loadData()
  loadStatistics()
})
</script>

<style scoped>
.labor-hour-container {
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
