<template>
  <div class="profit-container">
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
              <p class="stat-card__label">营业收入</p>
              <p class="stat-card__value">¥{{ formatNumber(stats.revenue) }}</p>
            </div>
            <el-icon :size="40" class="stat-card__icon"><TrendCharts /></el-icon>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="12" :sm="12" :md="6">
        <el-card shadow="hover" class="stat-card stat-card--orange">
          <div class="stat-card__body">
            <div class="stat-card__info">
              <p class="stat-card__label">营业成本</p>
              <p class="stat-card__value">¥{{ formatNumber(stats.cost) }}</p>
            </div>
            <el-icon :size="40" class="stat-card__icon"><Goods /></el-icon>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="12" :sm="12" :md="6">
        <el-card shadow="hover" class="stat-card stat-card--green">
          <div class="stat-card__body">
            <div class="stat-card__info">
              <p class="stat-card__label">毛利润</p>
              <p class="stat-card__value">¥{{ formatNumber(stats.grossProfit) }}</p>
            </div>
            <el-icon :size="40" class="stat-card__icon"><Money /></el-icon>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="12" :sm="12" :md="6">
        <el-card shadow="hover" class="stat-card stat-card--purple">
          <div class="stat-card__body">
            <div class="stat-card__info">
              <p class="stat-card__label">毛利率</p>
              <p class="stat-card__value">{{ stats.grossMargin }}%</p>
            </div>
            <el-icon :size="40" class="stat-card__icon"><DataAnalysis /></el-icon>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="stats-cards" style="margin-top: 20px">
      <el-col :xs="12" :sm="12" :md="6">
        <el-card shadow="hover" class="stat-card stat-card--cyan">
          <div class="stat-card__body">
            <div class="stat-card__info">
              <p class="stat-card__label">期间费用</p>
              <p class="stat-card__value">¥{{ formatNumber(stats.expenses) }}</p>
            </div>
            <el-icon :size="40" class="stat-card__icon"><Wallet /></el-icon>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="12" :sm="12" :md="6">
        <el-card shadow="hover" class="stat-card stat-card--pink">
          <div class="stat-card__body">
            <div class="stat-card__info">
              <p class="stat-card__label">净利润</p>
              <p class="stat-card__value">¥{{ formatNumber(stats.netProfit) }}</p>
            </div>
            <el-icon :size="40" class="stat-card__icon"><Coin /></el-icon>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="12" :sm="12" :md="6">
        <el-card shadow="hover" class="stat-card stat-card--indigo">
          <div class="stat-card__body">
            <div class="stat-card__info">
              <p class="stat-card__label">净利率</p>
              <p class="stat-card__value">{{ stats.netMargin }}%</p>
            </div>
            <el-icon :size="40" class="stat-card__icon"><DataLine /></el-icon>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="12" :sm="12" :md="6">
        <el-card shadow="hover" class="stat-card stat-card--teal">
          <div class="stat-card__body">
            <div class="stat-card__info">
              <p class="stat-card__label">同比增长</p>
              <p class="stat-card__value" :class="stats.yoy >= 0 ? 'positive' : 'negative'">
                {{ stats.yoy >= 0 ? '+' : '' }}{{ stats.yoy }}%
              </p>
            </div>
            <el-icon :size="40" class="stat-card__icon"><Promotion /></el-icon>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="12">
        <el-card shadow="hover">
          <template #header>
            <span>利润趋势分析</span>
          </template>
          <v-chart class="chart" :option="profitTrendOption" autoresize />
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card shadow="hover">
          <template #header>
            <span>收入成本构成</span>
          </template>
          <v-chart class="chart" :option="costCompositionOption" autoresize />
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="12">
        <el-card shadow="hover">
          <template #header>
            <span>毛利率走势</span>
          </template>
          <v-chart class="chart" :option="marginTrendOption" autoresize />
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card shadow="hover">
          <template #header>
            <span>产品利润贡献</span>
          </template>
          <v-chart class="chart" :option="productContributionOption" autoresize />
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="24">
        <el-card shadow="hover">
          <template #header>
            <span>月度利润明细</span>
          </template>
          <el-table :data="monthlyDetail" border stripe>
            <el-table-column prop="month" label="月份" width="100" align="center" />
            <el-table-column prop="revenue" label="营业收入" width="140" align="right">
              <template #default="{ row }">¥{{ formatNumber(row.revenue) }}</template>
            </el-table-column>
            <el-table-column prop="cost" label="营业成本" width="140" align="right">
              <template #default="{ row }">¥{{ formatNumber(row.cost) }}</template>
            </el-table-column>
            <el-table-column prop="grossProfit" label="毛利润" width="140" align="right">
              <template #default="{ row }">
                <span class="positive">¥{{ formatNumber(row.grossProfit) }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="grossMargin" label="毛利率" width="100" align="center">
              <template #default="{ row }">
                <el-tag :type="row.grossMargin >= 35 ? 'success' : row.grossMargin >= 25 ? 'warning' : 'danger'">
                  {{ row.grossMargin }}%
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="expenses" label="期间费用" width="140" align="right">
              <template #default="{ row }">¥{{ formatNumber(row.expenses) }}</template>
            </el-table-column>
            <el-table-column prop="netProfit" label="净利润" width="140" align="right">
              <template #default="{ row }">
                <span :class="row.netProfit >= 0 ? 'positive' : 'negative'">¥{{ formatNumber(row.netProfit) }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="netMargin" label="净利率" width="100" align="center">
              <template #default="{ row }">
                <el-tag :type="row.netMargin >= 15 ? 'success' : row.netMargin >= 8 ? 'warning' : 'danger'">
                  {{ row.netMargin }}%
                </el-tag>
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
import { TrendCharts, Goods, Money, DataAnalysis, Wallet, Coin, DataLine, Promotion } from '@element-plus/icons-vue'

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
  revenue: 0,
  cost: 0,
  grossProfit: 0,
  grossMargin: 0,
  expenses: 0,
  netProfit: 0,
  netMargin: 0,
  yoy: 0,
})

const profitTrendOption = ref<any>({})
const costCompositionOption = ref<any>({})
const marginTrendOption = ref<any>({})
const productContributionOption = ref<any>({})

const monthlyDetail = ref<any[]>([])

function formatNumber(num: number): string {
  return (num || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function loadData() {
  const months = ['1月', '2月', '3月', '4月', '5月', '6月']
  const revenueData = [120000, 145000, 138000, 155000, 142000, 156800]
  const costData = [72000, 87000, 82800, 93000, 85200, 94080]
  const grossProfitData = revenueData.map((v, i) => v - costData[i])
  const expenses = [18000, 21000, 19500, 22000, 20500, 23000]
  const netProfitData = grossProfitData.map((v, i) => v - expenses[i])

  stats.revenue = revenueData.reduce((s, v) => s + v, 0)
  stats.cost = costData.reduce((s, v) => s + v, 0)
  stats.grossProfit = stats.revenue - stats.cost
  stats.grossMargin = Math.round((stats.grossProfit / stats.revenue) * 100)
  stats.expenses = expenses.reduce((s, v) => s + v, 0)
  stats.netProfit = stats.grossProfit - stats.expenses
  stats.netMargin = Math.round((stats.netProfit / stats.revenue) * 100)
  stats.yoy = 15.6

  profitTrendOption.value = {
    tooltip: { trigger: 'axis' },
    legend: { data: ['营业收入', '营业成本', '毛利润', '净利润'], top: 0 },
    grid: { left: '3%', right: '4%', bottom: '12%', top: '15%', containLabel: true },
    xAxis: { 
      type: 'category', 
      boundaryGap: false, 
      data: months,
      axisLabel: {
        interval: 0,
        rotate: 0
      }
    },
    yAxis: { type: 'value', name: '金额(元)' },
    series: [
      {
        name: '营业收入',
        type: 'line',
        smooth: true,
        data: revenueData,
        itemStyle: { color: '#409EFF' },
        areaStyle: { color: 'rgba(64, 158, 255, 0.2)' }
      },
      {
        name: '营业成本',
        type: 'line',
        smooth: true,
        data: costData,
        itemStyle: { color: '#E6A23C' },
        areaStyle: { color: 'rgba(230, 162, 60, 0.2)' }
      },
      {
        name: '毛利润',
        type: 'line',
        smooth: true,
        data: grossProfitData,
        itemStyle: { color: '#67C23A' },
        areaStyle: { color: 'rgba(103, 194, 58, 0.2)' }
      },
      {
        name: '净利润',
        type: 'line',
        smooth: true,
        data: netProfitData,
        itemStyle: { color: '#8B5CF6' },
        areaStyle: { color: 'rgba(139, 92, 246, 0.2)' }
      }
    ]
  }

  costCompositionOption.value = {
    tooltip: { trigger: 'item', formatter: '{b}: ¥{c} ({d}%)' },
    legend: { orient: 'vertical', left: 'left' },
    series: [
      {
        name: '成本构成',
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: { borderRadius: 10, borderColor: '#fff', borderWidth: 2 },
        label: { show: false },
        emphasis: {
          label: { show: true, fontSize: '16', fontWeight: 'bold' }
        },
        labelLine: { show: false },
        data: [
          { value: 514080, name: '原材料成本' },
          { value: 120000, name: '人工成本' },
          { value: 85000, name: '制造费用' },
          { value: 60000, name: '销售费用' },
          { value: 45000, name: '管理费用' },
          { value: 33500, name: '财务费用' }
        ]
      }
    ]
  }

  marginTrendOption.value = {
    tooltip: { trigger: 'axis' },
    legend: { data: ['毛利率', '净利率'], top: 0 },
    grid: { left: '3%', right: '4%', bottom: '12%', top: '15%', containLabel: true },
    xAxis: { 
      type: 'category', 
      boundaryGap: false, 
      data: months,
      axisLabel: {
        interval: 0,
        rotate: 0
      }
    },
    yAxis: { type: 'value', name: '百分比(%)', axisLabel: { formatter: '{value}%' }, max: 50 },
    series: [
      {
        name: '毛利率',
        type: 'line',
        smooth: true,
        data: [40, 40, 40, 40, 40, 40].map((_, i) => Math.round((grossProfitData[i] / revenueData[i]) * 100)),
        itemStyle: { color: '#67C23A' },
        areaStyle: { color: 'rgba(103, 194, 58, 0.3)' }
      },
      {
        name: '净利率',
        type: 'line',
        smooth: true,
        data: netProfitData.map((v, i) => Math.round((v / revenueData[i]) * 100)),
        itemStyle: { color: '#8B5CF6' },
        areaStyle: { color: 'rgba(139, 92, 246, 0.3)' }
      }
    ]
  }

  productContributionOption.value = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' }
    },
    legend: { data: ['营业收入', '毛利润'] },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: {
      type: 'value',
      name: '金额(元)'
    },
    yAxis: {
      type: 'category',
      data: ['产品E', '产品D', '产品C', '产品B', '产品A']
    },
    series: [
      {
        name: '营业收入',
        type: 'bar',
        data: [85000, 120000, 180000, 220000, 251800],
        itemStyle: { color: '#409EFF' }
      },
      {
        name: '毛利润',
        type: 'bar',
        data: [34000, 48000, 72000, 88000, 100720],
        itemStyle: { color: '#67C23A' }
      }
    ]
  }

  monthlyDetail.value = months.map((m, i) => ({
    month: m,
    revenue: revenueData[i],
    cost: costData[i],
    grossProfit: grossProfitData[i],
    grossMargin: Math.round((grossProfitData[i] / revenueData[i]) * 100),
    expenses: expenses[i],
    netProfit: netProfitData[i],
    netMargin: Math.round((netProfitData[i] / revenueData[i]) * 100)
  }))
}

onMounted(() => {
  loadData()
})
</script>

<style scoped>
.profit-container {
  padding: 20px;
}

.toolbar {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  margin-bottom: 20px;
}

.stats-cards {
  margin-bottom: 0;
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
  font-size: 22px;
  font-weight: 700;
}

.stat-card--blue .stat-card__value { color: #3B82F6; }
.stat-card--orange .stat-card__value { color: #F59E0B; }
.stat-card--green .stat-card__value { color: #10B981; }
.stat-card--purple .stat-card__value { color: #8B5CF6; }
.stat-card--cyan .stat-card__value { color: #06B6D4; }
.stat-card--pink .stat-card__value { color: #EC4899; }
.stat-card--indigo .stat-card__value { color: #6366F1; }
.stat-card--teal .stat-card__value { color: #14B8A6; }

.stat-card__icon {
  opacity: 0.6;
}
.stat-card--blue .stat-card__icon { color: #3B82F6; }
.stat-card--orange .stat-card__icon { color: #F59E0B; }
.stat-card--green .stat-card__icon { color: #10B981; }
.stat-card--purple .stat-card__icon { color: #8B5CF6; }
.stat-card--cyan .stat-card__icon { color: #06B6D4; }
.stat-card--pink .stat-card__icon { color: #EC4899; }
.stat-card--indigo .stat-card__icon { color: #6366F1; }
.stat-card--teal .stat-card__icon { color: #14B8A6; }

.positive {
  color: #67c23a;
  font-weight: 600;
}

.negative {
  color: #f56c6c;
  font-weight: 600;
}

.chart {
  height: 320px;
}
</style>
