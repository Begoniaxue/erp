<template>
  <div class="report-container">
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
    </div>

    <el-row :gutter="20" class="stats-cards">
      <el-col :xs="12" :sm="12" :md="6">
        <el-card shadow="hover" class="stat-card stat-card--blue">
          <div class="stat-card__body">
            <div class="stat-card__info">
              <p class="stat-card__label">总收入</p>
              <p class="stat-card__value">¥{{ formatNumber(stats.totalIncome) }}</p>
            </div>
            <el-icon :size="40" class="stat-card__icon"><TrendCharts /></el-icon>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="12" :sm="12" :md="6">
        <el-card shadow="hover" class="stat-card stat-card--orange">
          <div class="stat-card__body">
            <div class="stat-card__info">
              <p class="stat-card__label">总支出</p>
              <p class="stat-card__value">¥{{ formatNumber(stats.totalExpense) }}</p>
            </div>
            <el-icon :size="40" class="stat-card__icon"><Wallet /></el-icon>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="12" :sm="12" :md="6">
        <el-card shadow="hover" class="stat-card stat-card--green">
          <div class="stat-card__body">
            <div class="stat-card__info">
              <p class="stat-card__label">净利润</p>
              <p class="stat-card__value">¥{{ formatNumber(stats.profit) }}</p>
            </div>
            <el-icon :size="40" class="stat-card__icon"><Money /></el-icon>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="12" :sm="12" :md="6">
        <el-card shadow="hover" class="stat-card stat-card--purple">
          <div class="stat-card__body">
            <div class="stat-card__info">
              <p class="stat-card__label">利润率</p>
              <p class="stat-card__value">{{ stats.profitRate }}%</p>
            </div>
            <el-icon :size="40" class="stat-card__icon"><DataLine /></el-icon>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="12">
        <el-card shadow="hover">
          <template #header>
            <span>收支趋势</span>
          </template>
          <v-chart class="chart" :option="trendChartOption" autoresize />
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card shadow="hover">
          <template #header>
            <span>支出构成</span>
          </template>
          <v-chart class="chart" :option="expensePieOption" autoresize />
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="24">
        <el-card shadow="hover">
          <template #header>
            <span>月度收入对比</span>
          </template>
          <v-chart class="chart bar-chart" :option="incomeBarOption" autoresize />
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="12">
        <el-card shadow="hover">
          <template #header>
            <span>应收账款情况</span>
          </template>
          <el-table :data="receivableSummary" border stripe>
            <el-table-column prop="status" label="状态" width="120" />
            <el-table-column prop="count" label="单据数" width="100" align="right" />
            <el-table-column prop="amount" label="金额(元)" width="150" align="right">
              <template #default="{ row }">¥{{ formatNumber(row.amount) }}</template>
            </el-table-column>
            <el-table-column prop="proportion" label="占比" width="120" align="center">
              <template #default="{ row }">
                <el-progress :percentage="row.proportion" :stroke-width="10" />
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card shadow="hover">
          <template #header>
            <span>应付账款情况</span>
          </template>
          <el-table :data="payableSummary" border stripe>
            <el-table-column prop="status" label="状态" width="120" />
            <el-table-column prop="count" label="单据数" width="100" align="right" />
            <el-table-column prop="amount" label="金额(元)" width="150" align="right">
              <template #default="{ row }">¥{{ formatNumber(row.amount) }}</template>
            </el-table-column>
            <el-table-column prop="proportion" label="占比" width="120" align="center">
              <template #default="{ row }">
                <el-progress :percentage="row.proportion" :stroke-width="10" />
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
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
import { TrendCharts, Wallet, Money, DataLine } from '@element-plus/icons-vue'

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

const dateRange = ref(['2024-01', '2024-06'])

const stats = reactive({
  totalIncome: 0,
  totalExpense: 0,
  profit: 0,
  profitRate: 0,
})

const trendChartOption = ref<any>({})
const expensePieOption = ref<any>({})
const incomeBarOption = ref<any>({})

const receivableSummary = ref<any[]>([])
const payableSummary = ref<any[]>([])

function formatNumber(num: number): string {
  return (num || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function loadData() {
  stats.totalIncome = 856800
  stats.totalExpense = 543200
  stats.profit = stats.totalIncome - stats.totalExpense
  stats.profitRate = Math.round((stats.profit / stats.totalIncome) * 100)

  const months = ['1月', '2月', '3月', '4月', '5月', '6月']
  const incomeData = [120000, 145000, 138000, 155000, 142000, 156800]
  const expenseData = [78000, 85000, 92000, 88000, 95000, 105200]

  trendChartOption.value = {
    tooltip: { trigger: 'axis' },
    legend: {
      data: ['收入', '支出', '净利润'],
      top: 10,
      textStyle: {
        fontSize: 12
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '15%',
      top: 50,
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: months,
      axisLabel: {
        fontSize: 11,
        margin: 8
      }
    },
    yAxis: {
      type: 'value',
      name: '金额(元)',
      nameTextStyle: {
        fontSize: 11
      }
    },
    series: [
      {
        name: '收入',
        type: 'line',
        smooth: true,
        data: incomeData,
        itemStyle: { color: '#409EFF' },
        areaStyle: { color: 'rgba(64, 158, 255, 0.3)' }
      },
      {
        name: '支出',
        type: 'line',
        smooth: true,
        data: expenseData,
        itemStyle: { color: '#E6A23C' },
        areaStyle: { color: 'rgba(230, 162, 60, 0.3)' }
      },
      {
        name: '净利润',
        type: 'line',
        smooth: true,
        data: incomeData.map((v, i) => v - expenseData[i]),
        itemStyle: { color: '#67C23A' },
        areaStyle: { color: 'rgba(103, 194, 58, 0.3)' }
      }
    ]
  }

  expensePieOption.value = {
    tooltip: { trigger: 'item', formatter: '{b}: ¥{c} ({d}%)' },
    legend: {
      orient: 'vertical',
      left: 10,
      top: 'center',
      textStyle: {
        fontSize: 11
      }
    },
    grid: {
      left: '30%',
      right: '5%',
      top: '10%',
      bottom: '10%'
    },
    series: [
      {
        name: '支出构成',
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['60%', '50%'],
        avoidLabelOverlap: false,
        itemStyle: { borderRadius: 10, borderColor: '#fff', borderWidth: 2 },
        label: { show: false },
        emphasis: {
          label: { show: true, fontSize: '16', fontWeight: 'bold' }
        },
        labelLine: { show: false },
        data: [
          { value: 180000, name: '采购成本' },
          { value: 95000, name: '人力成本' },
          { value: 68000, name: '运营费用' },
          { value: 52000, name: '办公费用' },
          { value: 45000, name: '差旅费' },
          { value: 38000, name: '税费' },
          { value: 65200, name: '其他' }
        ]
      }
    ]
  }

  incomeBarOption.value = {
    tooltip: { trigger: 'axis' },
    legend: {
      data: ['销售收入', '服务收入', '其他收入'],
      top: 10,
      textStyle: {
        fontSize: 12
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '15%',
      top: 50,
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: months,
      axisLabel: {
        fontSize: 11,
        margin: 8,
        rotate: 0
      }
    },
    yAxis: {
      type: 'value',
      name: '金额(元)',
      nameTextStyle: {
        fontSize: 11
      }
    },
    series: [
      {
        name: '销售收入',
        type: 'bar',
        stack: 'total',
        data: [95000, 115000, 108000, 125000, 112000, 126800],
        itemStyle: { color: '#409EFF' }
      },
      {
        name: '服务收入',
        type: 'bar',
        stack: 'total',
        data: [18000, 22000, 25000, 22000, 24000, 22000],
        itemStyle: { color: '#67C23A' }
      },
      {
        name: '其他收入',
        type: 'bar',
        stack: 'total',
        data: [7000, 8000, 5000, 8000, 6000, 8000],
        itemStyle: { color: '#909399' }
      }
    ]
  }

  const totalReceivable = 175000
  receivableSummary.value = [
    { status: '未收款', count: 2, amount: 145000, proportion: Math.round((145000 / totalReceivable) * 100) },
    { status: '部分收款', count: 1, amount: 30000, proportion: Math.round((30000 / totalReceivable) * 100) },
    { status: '已逾期', count: 1, amount: 80000, proportion: Math.round((80000 / totalReceivable) * 100) },
  ]

  const totalPayable = 85000
  payableSummary.value = [
    { status: '未付款', count: 2, amount: 42000, proportion: Math.round((42000 / totalPayable) * 100) },
    { status: '部分付款', count: 1, amount: 30000, proportion: Math.round((30000 / totalPayable) * 100) },
    { status: '已逾期', count: 1, amount: 28000, proportion: Math.round((28000 / totalPayable) * 100) },
  ]
}

onMounted(() => {
  loadData()
})
</script>

<style scoped>
.report-container {
  padding: 20px;
}

.toolbar {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  margin-bottom: 20px;
}

.stats-cards {
  margin-bottom: 20px;
}

.stat-card {
  border-radius: 8px;
}

.stat-card__body {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.stat-card__label {
  font-size: 14px;
  color: #909399;
  margin-bottom: 8px;
}

.stat-card__value {
  font-size: 24px;
  font-weight: 700;
}

.stat-card--blue .stat-card__value { color: #3B82F6; }
.stat-card--orange .stat-card__value { color: #F59E0B; }
.stat-card--green .stat-card__value { color: #10B981; }
.stat-card--purple .stat-card__value { color: #8B5CF6; }

.stat-card__icon {
  opacity: 0.6;
}
.stat-card--blue .stat-card__icon { color: #3B82F6; }
.stat-card--orange .stat-card__icon { color: #F59E0B; }
.stat-card--green .stat-card__icon { color: #10B981; }
.stat-card--purple .stat-card__icon { color: #8B5CF6; }

.chart {
  height: 320px;
}

.bar-chart {
  height: 350px;
}
</style>
