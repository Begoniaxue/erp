<template>
  <div class="statistics-container">
    <div class="toolbar">
      <el-date-picker
        v-model="dateRange"
        type="monthrange"
        range-separator="至"
        start-placeholder="开始月份"
        end-placeholder="结束月份"
        value-format="YYYY-MM"
        @change="loadData"
      />
      <el-radio-group v-model="dimension" @change="loadData">
        <el-radio-button value="employee">按员工</el-radio-button>
        <el-radio-button value="dept">按部门</el-radio-button>
        <el-radio-button value="product">按产品</el-radio-button>
      </el-radio-group>
    </div>

    <el-row :gutter="20" class="stats-cards">
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-item">
            <div class="stat-label">销售总额</div>
            <div class="stat-value">¥{{ formatNumber(totalSales) }}</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-item">
            <div class="stat-label">订单数量</div>
            <div class="stat-value">{{ formatNumber(orderCount) }}</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-item">
            <div class="stat-label">客户数量</div>
            <div class="stat-value">{{ formatNumber(customerCount) }}</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-item">
            <div class="stat-label">平均客单价</div>
            <div class="stat-value">¥{{ formatNumber(avgOrderValue) }}</div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="12">
        <el-card shadow="hover">
          <template #header>
            <span>{{ getChartTitle() }} - 柱状图</span>
          </template>
          <v-chart class="chart" :option="barChartOption" autoresize />
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card shadow="hover">
          <template #header>
            <span>{{ getChartTitle() }} - 饼图</span>
          </template>
          <v-chart class="chart" :option="pieChartOption" autoresize />
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="24">
        <el-card shadow="hover">
          <template #header>
            <span>销售趋势 - 折线图</span>
          </template>
          <v-chart class="chart line-chart" :option="lineChartOption" autoresize />
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="24">
        <el-card shadow="hover">
          <template #header>
            <span>销售明细</span>
          </template>
          <el-table :data="detailData" border stripe>
            <el-table-column prop="name" :label="getDetailLabel()" min-width="180" />
            <el-table-column prop="sales_amount" label="销售金额" width="150" align="right">
              <template #default="{ row }">¥{{ formatNumber(row.sales_amount) }}</template>
            </el-table-column>
            <el-table-column prop="order_count" label="订单数量" width="120" align="right" />
            <el-table-column prop="proportion" label="占比" width="120" align="center">
              <template #default="{ row }">
                <el-progress :percentage="row.proportion" :stroke-width="10" :show-text="true" />
              </template>
            </el-table-column>
            <el-table-column prop="rank" label="排名" width="100" align="center">
              <template #default="{ row }">
                <el-tag v-if="row.rank <= 3" :type="getRankTagType(row.rank)">{{ row.rank }}</el-tag>
                <span v-else>{{ row.rank }}</span>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import VChart from 'vue-echarts'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { BarChart, PieChart, LineChart } from 'echarts/charts'
import {
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent,
  DatasetComponent,
  TransformComponent
} from 'echarts/components'

use([
  CanvasRenderer,
  BarChart,
  PieChart,
  LineChart,
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent,
  DatasetComponent,
  TransformComponent
])

const dimension = ref('employee')
const dateRange = ref(['2024-01', '2024-06'])

const totalSales = ref(0)
const orderCount = ref(0)
const customerCount = ref(0)
const avgOrderValue = ref(0)

const barChartOption = ref<any>({})
const pieChartOption = ref<any>({})
const lineChartOption = ref<any>({})
const detailData = ref<any[]>([])

const mockEmployeeData = [
  { name: '张三', sales_amount: 580000, order_count: 120 },
  { name: '李四', sales_amount: 450000, order_count: 95 },
  { name: '王五', sales_amount: 380000, order_count: 80 },
  { name: '赵六', sales_amount: 320000, order_count: 65 },
  { name: '钱七', sales_amount: 280000, order_count: 55 },
]

const mockDeptData = [
  { name: '销售一部', sales_amount: 1200000, order_count: 250 },
  { name: '销售二部', sales_amount: 980000, order_count: 200 },
  { name: '销售三部', sales_amount: 750000, order_count: 160 },
  { name: '电商部', sales_amount: 560000, order_count: 120 },
]

const mockProductData = [
  { name: '笔记本电脑', sales_amount: 850000, order_count: 170 },
  { name: '无线鼠标', sales_amount: 420000, order_count: 4200 },
  { name: '机械键盘', sales_amount: 380000, order_count: 1270 },
  { name: '显示器', sales_amount: 320000, order_count: 200 },
  { name: '耳机', sales_amount: 280000, order_count: 930 },
  { name: 'U盘', sales_amount: 240000, order_count: 4800 },
]

const mockTrendData = {
  months: ['1月', '2月', '3月', '4月', '5月', '6月'],
  sales: [450000, 520000, 480000, 610000, 550000, 680000],
  orders: [85, 92, 88, 105, 98, 115]
}

function formatNumber(num: number): string {
  return num.toLocaleString()
}

function getChartTitle(): string {
  const map: Record<string, string> = {
    employee: '员工业绩',
    dept: '部门业绩',
    product: '产品业绩'
  }
  return map[dimension.value] || '业绩统计'
}

function getDetailLabel(): string {
  const map: Record<string, string> = {
    employee: '员工',
    dept: '部门',
    product: '产品'
  }
  return map[dimension.value] || '名称'
}

function getRankTagType(rank: number): any {
  const map: Record<number, any> = {
    1: 'danger',
    2: 'warning',
    3: 'success'
  }
  return map[rank] || 'info'
}

function loadData() {
  let data: any[] = []
  if (dimension.value === 'employee') {
    data = mockEmployeeData
  } else if (dimension.value === 'dept') {
    data = mockDeptData
  } else {
    data = mockProductData
  }

  const total = data.reduce((sum, item) => sum + item.sales_amount, 0)
  detailData.value = data
    .map((item, index) => ({
      ...item,
      proportion: Math.round((item.sales_amount / total) * 100),
      rank: index + 1
    }))
    .sort((a, b) => b.sales_amount - a.sales_amount)
    .map((item, index) => ({ ...item, rank: index + 1 }))

  totalSales.value = data.reduce((sum, item) => sum + item.sales_amount, 0)
  orderCount.value = data.reduce((sum, item) => sum + item.order_count, 0)
  customerCount.value = Math.floor(Math.random() * 50) + 100
  avgOrderValue.value = Math.round(totalSales.value / orderCount.value)

  barChartOption.value = {
    tooltip: { trigger: 'axis' },
    legend: { data: ['销售金额', '订单数量'] },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: { type: 'category', data: data.map(item => item.name) },
    yAxis: [
      { type: 'value', name: '销售金额' },
      { type: 'value', name: '订单数量' }
    ],
    series: [
      {
        name: '销售金额',
        type: 'bar',
        data: data.map(item => item.sales_amount),
        itemStyle: { color: '#409EFF' }
      },
      {
        name: '订单数量',
        type: 'bar',
        yAxisIndex: 1,
        data: data.map(item => item.order_count),
        itemStyle: { color: '#67C23A' }
      }
    ]
  }

  pieChartOption.value = {
    tooltip: { trigger: 'item' },
    legend: { orient: 'vertical', left: 'left' },
    series: [
      {
        name: '销售金额',
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: { borderRadius: 10, borderColor: '#fff', borderWidth: 2 },
        label: { show: false },
        emphasis: {
          label: { show: true, fontSize: '16', fontWeight: 'bold' }
        },
        labelLine: { show: false },
        data: data.map(item => ({ value: item.sales_amount, name: item.name }))
      }
    ]
  }

  lineChartOption.value = {
    tooltip: { trigger: 'axis' },
    legend: { data: ['销售金额', '订单数量'] },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: { type: 'category', boundaryGap: false, data: mockTrendData.months },
    yAxis: [
      { type: 'value', name: '销售金额' },
      { type: 'value', name: '订单数量' }
    ],
    series: [
      {
        name: '销售金额',
        type: 'line',
        smooth: true,
        data: mockTrendData.sales,
        itemStyle: { color: '#409EFF' },
        areaStyle: { color: 'rgba(64, 158, 255, 0.3)' }
      },
      {
        name: '订单数量',
        type: 'line',
        smooth: true,
        yAxisIndex: 1,
        data: mockTrendData.orders,
        itemStyle: { color: '#67C23A' },
        areaStyle: { color: 'rgba(103, 194, 58, 0.3)' }
      }
    ]
  }
}

onMounted(() => {
  loadData()
})
</script>

<style scoped>
.statistics-container {
  padding: 20px;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.stats-cards {
  margin-bottom: 20px;
}

.stat-item {
  text-align: center;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
}

.chart {
  height: 350px;
}

.line-chart {
  height: 400px;
}
</style>
