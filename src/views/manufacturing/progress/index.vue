<template>
  <div class="progress-container">
    <div class="toolbar">
      <el-input
        v-model="searchWorkOrderNo"
        placeholder="搜索工单号"
        clearable
        style="width: 200px"
        :prefix-icon="Search"
        @clear="loadData"
        @keyup.enter="loadData"
      />
      <el-input
        v-model="searchProductName"
        placeholder="搜索产品名称"
        clearable
        style="width: 200px; margin-left: 10px"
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
      />
      <el-button type="primary" :icon="Search" @click="loadData">查询</el-button>
      <el-button :icon="Refresh" @click="resetSearch">重置</el-button>
    </div>

    <el-row :gutter="20" class="stats-cards">
      <el-col :span="4">
        <el-card shadow="hover">
          <el-statistic title="待排产工单数" :value="statistics.pending_count" value-style="color: #e6a23c" />
        </el-card>
      </el-col>
      <el-col :span="4">
        <el-card shadow="hover">
          <el-statistic title="生产中工单数" :value="statistics.producing_count" value-style="color: #409eff" />
        </el-card>
      </el-col>
      <el-col :span="4">
        <el-card shadow="hover">
          <el-statistic title="已完工工单数" :value="statistics.completed_count" value-style="color: #67c23a" />
        </el-card>
      </el-col>
      <el-col :span="4">
        <el-card shadow="hover">
          <el-statistic title="已关闭工单数" :value="statistics.closed_count" value-style="color: #909399" />
        </el-card>
      </el-col>
      <el-col :span="4">
        <el-card shadow="hover">
          <el-statistic title="今日产量" :value="statistics.today_output" value-style="color: #f56c6c" />
        </el-card>
      </el-col>
      <el-col :span="4">
        <el-card shadow="hover">
          <el-statistic title="累计产量" :value="statistics.total_output" value-style="color: #9c27b0" />
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="hover" style="margin-top: 20px">
      <template #header>
        <span>生产进度列表</span>
      </template>
      <el-table :data="filteredList" border stripe v-loading="loading">
        <el-table-column prop="work_order_no" label="工单号" width="160" />
        <el-table-column prop="product_name" label="产品名称" min-width="180" />
        <el-table-column prop="plan_quantity" label="计划数量" width="100" align="right" />
        <el-table-column prop="completed_quantity" label="已完成数量" width="120" align="right" />
        <el-table-column label="完成率" width="180" align="center">
          <template #default="{ row }">
            <el-progress
              :percentage="row.completion_rate"
              :stroke-width="12"
              :color="getProgressColor(row.completion_rate)"
            />
          </template>
        </el-table-column>
        <el-table-column label="工序进度" min-width="200">
          <template #default="{ row }">
            <div class="process-progress">
              <div
                v-for="(process, index) in row.processes"
                :key="index"
                class="process-item"
                :class="getProcessStatusClass(process.status)"
              >
                <div class="process-dot"></div>
                <div class="process-name">{{ process.process_name }}</div>
                <div v-if="index < row.processes.length - 1" class="process-line"></div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="start_time" label="开始时间" width="160" />
        <el-table-column prop="estimated_end_time" label="预计完成时间" width="160" />
        <el-table-column label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100" align="center" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="viewDetail(row)">详情</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="detailVisible" title="工单进度详情" width="800px">
      <el-descriptions :column="2" border v-if="currentOrder">
        <el-descriptions-item label="工单号">{{ currentOrder.work_order_no }}</el-descriptions-item>
        <el-descriptions-item label="产品名称">{{ currentOrder.product_name }}</el-descriptions-item>
        <el-descriptions-item label="计划数量">{{ currentOrder.plan_quantity }}</el-descriptions-item>
        <el-descriptions-item label="已完成数量">{{ currentOrder.completed_quantity }}</el-descriptions-item>
        <el-descriptions-item label="开始时间">{{ currentOrder.start_time }}</el-descriptions-item>
        <el-descriptions-item label="预计完成时间">{{ currentOrder.estimated_end_time }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusTagType(currentOrder.status)">{{ getStatusText(currentOrder.status) }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="完成率">{{ currentOrder.completion_rate }}%</el-descriptions-item>
      </el-descriptions>
      <div style="margin-top: 20px" v-if="currentOrder">
        <h4>工序进度详情</h4>
        <el-table :data="currentOrder.processes" border size="small">
          <el-table-column prop="process_name" label="工序名称" width="150" />
          <el-table-column prop="workcenter_name" label="工作中心" width="150" />
          <el-table-column prop="plan_quantity" label="计划数量" width="100" align="right" />
          <el-table-column prop="completed_quantity" label="完成数量" width="100" align="right" />
          <el-table-column label="完成率" width="180" align="center">
            <template #default="{ row }">
              <el-progress
                :percentage="row.plan_quantity > 0 ? Math.round((row.completed_quantity / row.plan_quantity) * 100) : 0"
                :stroke-width="10"
              />
            </template>
          </el-table-column>
          <el-table-column label="状态" width="100" align="center">
            <template #default="{ row }">
              <el-tag :type="getProcessTagType(row.status)">{{ getProcessStatusText(row.status) }}</el-tag>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Search, Refresh } from '@element-plus/icons-vue'
import {
  getWorkOrderProgress,
  getWorkOrderStatistics
} from '@/api/manufacturing'

interface ProcessItem {
  process_name: string
  workcenter_name: string
  plan_quantity: number
  completed_quantity: number
  status: number
}

interface ProgressItem {
  id: number
  work_order_no: string
  product_name: string
  plan_quantity: number
  completed_quantity: number
  completion_rate: number
  start_time: string
  estimated_end_time: string
  status: number
  processes: ProcessItem[]
}

interface StatisticsData {
  pending_count: number
  producing_count: number
  completed_count: number
  closed_count: number
  today_output: number
  total_output: number
}

const loading = ref(false)
const detailVisible = ref(false)
const searchWorkOrderNo = ref('')
const searchProductName = ref('')
const dateRange = ref<string[]>([])

const progressList = ref<ProgressItem[]>([])
const statistics = reactive<StatisticsData>({
  pending_count: 0,
  producing_count: 0,
  completed_count: 0,
  closed_count: 0,
  today_output: 0,
  total_output: 0
})
const currentOrder = ref<ProgressItem | null>(null)

const mockProgressData: ProgressItem[] = [
  {
    id: 1,
    work_order_no: 'WO202401001',
    product_name: '笔记本电脑-A款',
    plan_quantity: 100,
    completed_quantity: 85,
    completion_rate: 85,
    start_time: '2024-01-15 08:00',
    estimated_end_time: '2024-01-20 18:00',
    status: 2,
    processes: [
      { process_name: 'SMT贴片', workcenter_name: 'SMT车间', plan_quantity: 100, completed_quantity: 100, status: 2 },
      { process_name: '插件焊接', workcenter_name: '插件车间', plan_quantity: 100, completed_quantity: 100, status: 2 },
      { process_name: '组装测试', workcenter_name: '组装车间', plan_quantity: 100, completed_quantity: 85, status: 1 },
      { process_name: '包装入库', workcenter_name: '包装车间', plan_quantity: 100, completed_quantity: 0, status: 0 }
    ]
  },
  {
    id: 2,
    work_order_no: 'WO202401002',
    product_name: '无线鼠标',
    plan_quantity: 500,
    completed_quantity: 500,
    completion_rate: 100,
    start_time: '2024-01-10 08:00',
    estimated_end_time: '2024-01-15 18:00',
    status: 3,
    processes: [
      { process_name: 'SMT贴片', workcenter_name: 'SMT车间', plan_quantity: 500, completed_quantity: 500, status: 2 },
      { process_name: '插件焊接', workcenter_name: '插件车间', plan_quantity: 500, completed_quantity: 500, status: 2 },
      { process_name: '组装测试', workcenter_name: '组装车间', plan_quantity: 500, completed_quantity: 500, status: 2 },
      { process_name: '包装入库', workcenter_name: '包装车间', plan_quantity: 500, completed_quantity: 500, status: 2 }
    ]
  },
  {
    id: 3,
    work_order_no: 'WO202401003',
    product_name: '机械键盘',
    plan_quantity: 200,
    completed_quantity: 60,
    completion_rate: 30,
    start_time: '2024-01-18 08:00',
    estimated_end_time: '2024-01-25 18:00',
    status: 2,
    processes: [
      { process_name: 'SMT贴片', workcenter_name: 'SMT车间', plan_quantity: 200, completed_quantity: 200, status: 2 },
      { process_name: '插件焊接', workcenter_name: '插件车间', plan_quantity: 200, completed_quantity: 60, status: 1 },
      { process_name: '组装测试', workcenter_name: '组装车间', plan_quantity: 200, completed_quantity: 0, status: 0 },
      { process_name: '包装入库', workcenter_name: '包装车间', plan_quantity: 200, completed_quantity: 0, status: 0 }
    ]
  },
  {
    id: 4,
    work_order_no: 'WO202401004',
    product_name: '显示器-27寸',
    plan_quantity: 150,
    completed_quantity: 0,
    completion_rate: 0,
    start_time: '',
    estimated_end_time: '2024-01-30 18:00',
    status: 1,
    processes: [
      { process_name: 'SMT贴片', workcenter_name: 'SMT车间', plan_quantity: 150, completed_quantity: 0, status: 0 },
      { process_name: '插件焊接', workcenter_name: '插件车间', plan_quantity: 150, completed_quantity: 0, status: 0 },
      { process_name: '组装测试', workcenter_name: '组装车间', plan_quantity: 150, completed_quantity: 0, status: 0 },
      { process_name: '包装入库', workcenter_name: '包装车间', plan_quantity: 150, completed_quantity: 0, status: 0 }
    ]
  },
  {
    id: 5,
    work_order_no: 'WO202401005',
    product_name: '耳机-B款',
    plan_quantity: 300,
    completed_quantity: 150,
    completion_rate: 50,
    start_time: '2024-01-16 08:00',
    estimated_end_time: '2024-01-23 18:00',
    status: 2,
    processes: [
      { process_name: 'SMT贴片', workcenter_name: 'SMT车间', plan_quantity: 300, completed_quantity: 300, status: 2 },
      { process_name: '插件焊接', workcenter_name: '插件车间', plan_quantity: 300, completed_quantity: 300, status: 2 },
      { process_name: '组装测试', workcenter_name: '组装车间', plan_quantity: 300, completed_quantity: 150, status: 1 },
      { process_name: '包装入库', workcenter_name: '包装车间', plan_quantity: 300, completed_quantity: 0, status: 0 }
    ]
  }
]

const filteredList = computed(() => {
  let result = progressList.value
  if (searchWorkOrderNo.value) {
    const keyword = searchWorkOrderNo.value.toLowerCase()
    result = result.filter(item => item.work_order_no.toLowerCase().includes(keyword))
  }
  if (searchProductName.value) {
    const keyword = searchProductName.value.toLowerCase()
    result = result.filter(item => item.product_name.toLowerCase().includes(keyword))
  }
  if (dateRange.value && dateRange.value.length === 2) {
    const [start, end] = dateRange.value
    result = result.filter(item => {
      if (!item.start_time) return true
      const itemDate = item.start_time.substring(0, 10)
      return itemDate >= start && itemDate <= end
    })
  }
  return result
})

function getProgressColor(percentage: number): string {
  if (percentage >= 100) return '#67c23a'
  if (percentage >= 60) return '#409eff'
  if (percentage >= 30) return '#e6a23c'
  return '#f56c6c'
}

function getStatusTagType(status: number): 'primary' | 'success' | 'warning' | 'info' | 'danger' {
  const map: Record<number, any> = {
    1: 'warning',
    2: 'primary',
    3: 'success',
    4: 'info'
  }
  return map[status] || 'info'
}

function getStatusText(status: number): string {
  const map: Record<number, string> = {
    1: '待排产',
    2: '生产中',
    3: '已完工',
    4: '已关闭'
  }
  return map[status] || '未知'
}

function getProcessStatusClass(status: number): string {
  const map: Record<number, string> = {
    0: 'pending',
    1: 'processing',
    2: 'completed'
  }
  return map[status] || 'pending'
}

function getProcessTagType(status: number): 'primary' | 'success' | 'warning' | 'info' {
  const map: Record<number, any> = {
    0: 'info',
    1: 'primary',
    2: 'success'
  }
  return map[status] || 'info'
}

function getProcessStatusText(status: number): string {
  const map: Record<number, string> = {
    0: '待开始',
    1: '进行中',
    2: '已完成'
  }
  return map[status] || '未知'
}

function viewDetail(row: ProgressItem) {
  currentOrder.value = row
  detailVisible.value = true
}

function resetSearch() {
  searchWorkOrderNo.value = ''
  searchProductName.value = ''
  dateRange.value = []
  loadData()
}

async function loadStatistics() {
  try {
    const res: any = await getWorkOrderStatistics()
    if (res.data) {
      Object.assign(statistics, res.data)
    } else {
      statistics.pending_count = 5
      statistics.producing_count = 12
      statistics.completed_count = 28
      statistics.closed_count = 8
      statistics.today_output = 256
      statistics.total_output = 12580
    }
  } catch {
    statistics.pending_count = 5
    statistics.producing_count = 12
    statistics.completed_count = 28
    statistics.closed_count = 8
    statistics.today_output = 256
    statistics.total_output = 12580
  }
}

async function loadProgress() {
  loading.value = true
  try {
    const params: any = {}
    if (searchWorkOrderNo.value) params.work_order_no = searchWorkOrderNo.value
    if (searchProductName.value) params.product_name = searchProductName.value
    if (dateRange.value && dateRange.value.length === 2) {
      params.start_date = dateRange.value[0]
      params.end_date = dateRange.value[1]
    }
    const res: any = await getWorkOrderProgress(params)
    progressList.value = res.data || mockProgressData
  } catch {
    progressList.value = mockProgressData
  } finally {
    loading.value = false
  }
}

function loadData() {
  loadProgress()
}

onMounted(() => {
  loadStatistics()
  loadData()
})
</script>

<style scoped>
.progress-container {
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

.process-progress {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 8px 0;
}

.process-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
}

.process-dot {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background-color: #dcdfe6;
  margin-bottom: 4px;
}

.process-item.completed .process-dot {
  background-color: #67c23a;
}

.process-item.processing .process-dot {
  background-color: #409eff;
  animation: pulse 1.5s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% {
    box-shadow: 0 0 0 0 rgba(64, 158, 255, 0.5);
  }
  50% {
    box-shadow: 0 0 0 6px rgba(64, 158, 255, 0);
  }
}

.process-name {
  font-size: 12px;
  color: #909399;
  white-space: nowrap;
}

.process-item.completed .process-name {
  color: #67c23a;
}

.process-item.processing .process-name {
  color: #409eff;
}

.process-line {
  position: absolute;
  top: 8px;
  left: 100%;
  width: 30px;
  height: 2px;
  background-color: #dcdfe6;
  margin-left: 4px;
}

.process-item.completed + .process-line,
.process-item.completed .process-line {
  background-color: #67c23a;
}
</style>
