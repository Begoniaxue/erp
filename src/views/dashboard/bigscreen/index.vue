<template>
  <div class="bigscreen-container">
    <div class="bigscreen-header">
      <div class="header-left">
        <h1 class="title">企业数据大屏看板</h1>
        <span class="subtitle">{{ currentTime }}</span>
      </div>
      <div class="header-center">
        <el-select v-model="quickDate" @change="handleQuickDateChange" class="quick-select">
          <el-option label="今日" value="today" />
          <el-option label="本周" value="week" />
          <el-option label="本月" value="month" />
          <el-option label="本季度" value="quarter" />
          <el-option label="本年" value="year" />
        </el-select>
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="YYYY-MM-DD"
          class="date-picker"
          @change="loadData"
        />
        <el-select v-model="filters.deptId" placeholder="选择部门" clearable class="filter-select" @change="loadData">
          <el-option v-for="dept in deptOptions" :key="dept.id" :label="dept.dept_name" :value="dept.id" />
        </el-select>
        <el-select v-model="filters.productId" placeholder="选择产品" clearable class="filter-select" @change="loadData">
          <el-option v-for="product in productOptions" :key="product.id" :label="product.product_name" :value="product.id" />
        </el-select>
        <el-select v-model="filters.employeeId" placeholder="选择员工" clearable class="filter-select" @change="loadData">
          <el-option v-for="emp in employeeOptions" :key="emp.id" :label="emp.emp_name" :value="emp.id" />
        </el-select>
      </div>
      <div class="header-right">
        <el-button type="primary" @click="showSaveConditionDialog">
          <el-icon><Collection /></el-icon>
          保存条件
        </el-button>
        <el-select v-model="selectedCondition" placeholder="常用条件" clearable class="condition-select" @change="applyCondition">
          <el-option v-for="cond in savedConditions" :key="cond.id" :label="cond.condition_name" :value="cond.id" />
        </el-select>
        <el-button @click="refreshData">
          <el-icon><Refresh /></el-icon>
          刷新
        </el-button>
      </div>
    </div>

    <div class="stat-cards">
      <div class="stat-card revenue">
        <div class="stat-icon">
          <el-icon :size="48"><Money /></el-icon>
        </div>
        <div class="stat-info">
          <p class="stat-label">总营收</p>
          <p class="stat-value">¥{{ formatNumber(dashboardData.stats?.total_revenue || 0) }}</p>
          <p class="stat-sub">销售收入</p>
        </div>
      </div>
      <div class="stat-card order">
        <div class="stat-icon">
          <el-icon :size="48"><ShoppingCart /></el-icon>
        </div>
        <div class="stat-info">
          <p class="stat-label">订单总量</p>
          <p class="stat-value">{{ formatNumber((dashboardData.stats?.sales_order_count || 0) + (dashboardData.stats?.purchase_order_count || 0)) }}</p>
          <p class="stat-sub">销售: {{ dashboardData.stats?.sales_order_count || 0 }} / 采购: {{ dashboardData.stats?.purchase_order_count || 0 }}</p>
        </div>
      </div>
      <div class="stat-card inventory">
        <div class="stat-icon">
          <el-icon :size="48"><Goods /></el-icon>
        </div>
        <div class="stat-info">
          <p class="stat-label">库存总量</p>
          <p class="stat-value">{{ formatNumber(dashboardData.stats?.total_inventory || 0) }}</p>
          <p class="stat-sub">库存总价值: ¥{{ formatNumber(dashboardData.inventoryByCategory?.reduce((sum: number, item: any) => sum + item.total_cost, 0) || 0) }}</p>
        </div>
      </div>
      <div class="stat-card alert">
        <div class="stat-icon">
          <el-icon :size="48"><Warning /></el-icon>
        </div>
        <div class="stat-info">
          <p class="stat-label">待办预警</p>
          <p class="stat-value">{{ alertCount }}</p>
          <p class="stat-sub">
            <span class="urgent">紧急: {{ urgentCount }}</span>
            <span class="important">重要: {{ importantCount }}</span>
          </p>
        </div>
      </div>
      <div class="stat-card production">
        <div class="stat-icon">
          <el-icon :size="48"><Tools /></el-icon>
        </div>
        <div class="stat-info">
          <p class="stat-label">生产工单</p>
          <p class="stat-value">{{ formatNumber(dashboardData.stats?.production_order_count || 0) }}</p>
          <p class="stat-sub">本月生产任务</p>
        </div>
      </div>
      <div class="stat-card finance">
        <div class="stat-icon">
          <el-icon :size="48"><Wallet /></el-icon>
        </div>
        <div class="stat-info">
          <p class="stat-label">收支净额</p>
          <p class="stat-value" :class="{ positive: netIncome >= 0, negative: netIncome < 0 }">
            ¥{{ formatNumber(netIncome) }}
          </p>
          <p class="stat-sub">收入: ¥{{ formatNumber(dashboardData.stats?.total_income || 0) }} / 支出: ¥{{ formatNumber(dashboardData.stats?.total_expense || 0) }}</p>
        </div>
      </div>
    </div>

    <el-tabs v-model="activeTab" class="main-tabs" @tab-change="handleTabChange">
      <el-tab-pane label="综合概览" name="overview">
        <div class="charts-row">
          <el-card shadow="hover" class="chart-card">
            <template #header>
              <div class="card-header">
                <span>销售趋势</span>
                <div class="card-actions">
                  <el-button size="small" @click="exportChartExcel('salesTrend')">导出</el-button>
                </div>
              </div>
            </template>
            <v-chart class="chart" :option="salesTrendOption" autoresize />
          </el-card>
          <el-card shadow="hover" class="chart-card">
            <template #header>
              <div class="card-header">
                <span>月度对比分析</span>
                <div class="card-actions">
                  <el-button size="small" @click="exportChartExcel('monthlyComparison')">导出</el-button>
                </div>
              </div>
            </template>
            <v-chart class="chart" :option="monthlyComparisonOption" autoresize />
          </el-card>
        </div>
        <div class="charts-row">
          <el-card shadow="hover" class="chart-card">
            <template #header>
              <div class="card-header">
                <span>热销产品TOP10</span>
                <div class="card-actions">
                  <el-button size="small" @click="exportChartExcel('topProducts')">导出</el-button>
                </div>
              </div>
            </template>
            <v-chart class="chart" :option="topProductsOption" autoresize />
          </el-card>
          <el-card shadow="hover" class="chart-card">
            <template #header>
              <div class="card-header">
                <span>库存分类统计</span>
                <div class="card-actions">
                  <el-button size="small" @click="exportChartExcel('inventoryByCategory')">导出</el-button>
                </div>
              </div>
            </template>
            <v-chart class="chart" :option="inventoryCategoryOption" autoresize />
          </el-card>
        </div>
        <div class="charts-row">
          <el-card shadow="hover" class="chart-card">
            <template #header>
              <div class="card-header">
                <span>员工业绩排名</span>
                <div class="card-actions">
                  <el-button size="small" @click="exportChartExcel('salesByEmployee')">导出</el-button>
                </div>
              </div>
            </template>
            <v-chart class="chart" :option="salesByEmployeeOption" autoresize />
          </el-card>
          <el-card shadow="hover" class="chart-card">
            <template #header>
              <div class="card-header">
                <span>生产效率分析</span>
                <div class="card-actions">
                  <el-button size="small" @click="exportChartExcel('productionEfficiency')">导出</el-button>
                </div>
              </div>
            </template>
            <v-chart class="chart" :option="productionEfficiencyOption" autoresize />
          </el-card>
        </div>
      </el-tab-pane>

      <el-tab-pane label="采购报表" name="purchase">
        <div class="report-container">
          <div class="report-toolbar">
            <el-button type="primary" @click="exportReport('purchase')">
              <el-icon><Download /></el-icon>
              导出Excel
            </el-button>
            <el-button @click="printReport">
              <el-icon><Printer /></el-icon>
              打印/PDF
            </el-button>
            <el-button @click="showTemplateDialog('purchase')">
              <el-icon><Tickets /></el-icon>
              模板管理
            </el-button>
          </div>
          <el-table :data="reportData" border stripe v-loading="reportLoading">
            <el-table-column prop="order_no" label="订单编号" min-width="150" />
            <el-table-column prop="title" label="订单标题" min-width="200" show-overflow-tooltip />
            <el-table-column prop="supplier_name" label="供应商" min-width="150" />
            <el-table-column prop="order_date" label="订单日期" min-width="120" />
            <el-table-column prop="total_amount" label="订单金额" min-width="120">
              <template #default="{ row }">
                ¥{{ formatNumber(row.total_amount) }}
              </template>
            </el-table-column>
            <el-table-column prop="status_name" label="状态" min-width="100">
              <template #default="{ row }">
                <el-tag :type="getStatusType(row.status)">{{ row.status_name }}</el-tag>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-tab-pane>

      <el-tab-pane label="销售报表" name="sales">
        <div class="report-container">
          <div class="report-toolbar">
            <el-button type="primary" @click="exportReport('sales')">
              <el-icon><Download /></el-icon>
              导出Excel
            </el-button>
            <el-button @click="printReport">
              <el-icon><Printer /></el-icon>
              打印/PDF
            </el-button>
            <el-button @click="showTemplateDialog('sales')">
              <el-icon><Tickets /></el-icon>
              模板管理
            </el-button>
          </div>
          <el-table :data="reportData" border stripe v-loading="reportLoading">
            <el-table-column prop="order_no" label="订单编号" min-width="150" />
            <el-table-column prop="title" label="订单标题" min-width="200" show-overflow-tooltip />
            <el-table-column prop="customer_name" label="客户名称" min-width="150" />
            <el-table-column prop="salesman_name" label="销售员" min-width="120" />
            <el-table-column prop="order_date" label="订单日期" min-width="120" />
            <el-table-column prop="total_amount" label="订单金额" min-width="120">
              <template #default="{ row }">
                ¥{{ formatNumber(row.total_amount) }}
              </template>
            </el-table-column>
            <el-table-column prop="status_name" label="状态" min-width="100">
              <template #default="{ row }">
                <el-tag :type="getStatusType(row.status)">{{ row.status_name }}</el-tag>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-tab-pane>

      <el-tab-pane label="库存报表" name="inventory">
        <div class="report-container">
          <div class="report-toolbar">
            <el-button type="primary" @click="exportReport('inventory')">
              <el-icon><Download /></el-icon>
              导出Excel
            </el-button>
            <el-button @click="printReport">
              <el-icon><Printer /></el-icon>
              打印/PDF
            </el-button>
            <el-button @click="showTemplateDialog('inventory')">
              <el-icon><Tickets /></el-icon>
              模板管理
            </el-button>
          </div>
          <el-table :data="reportData" border stripe v-loading="reportLoading">
            <el-table-column prop="material_code" label="物料编码" min-width="120" />
            <el-table-column prop="material_name" label="物料名称" min-width="180" />
            <el-table-column prop="specification" label="规格型号" min-width="150" show-overflow-tooltip />
            <el-table-column prop="unit" label="单位" min-width="80" />
            <el-table-column prop="warehouse_name" label="仓库" min-width="120" />
            <el-table-column prop="location_name" label="库位" min-width="120" />
            <el-table-column prop="quantity" label="库存数量" min-width="110">
              <template #default="{ row }">
                <span :class="{ 'low-stock': row.quantity < row.safe_stock }">{{ formatNumber(row.quantity) }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="available_quantity" label="可用数量" min-width="110" />
            <el-table-column prop="total_cost" label="总成本" min-width="120">
              <template #default="{ row }">
                ¥{{ formatNumber(row.total_cost) }}
              </template>
            </el-table-column>
            <el-table-column prop="last_in_date" label="最后入库" min-width="150" />
          </el-table>
        </div>
      </el-tab-pane>

      <el-tab-pane label="生产报表" name="production">
        <div class="report-container">
          <div class="report-toolbar">
            <el-button type="primary" @click="exportReport('production')">
              <el-icon><Download /></el-icon>
              导出Excel
            </el-button>
            <el-button @click="printReport">
              <el-icon><Printer /></el-icon>
              打印/PDF
            </el-button>
            <el-button @click="showTemplateDialog('production')">
              <el-icon><Tickets /></el-icon>
              模板管理
            </el-button>
          </div>
          <el-table :data="reportData" border stripe v-loading="reportLoading">
            <el-table-column prop="work_order_no" label="工单号" min-width="150" />
            <el-table-column prop="product_name" label="产品名称" min-width="180" />
            <el-table-column prop="specification" label="规格型号" min-width="150" />
            <el-table-column prop="plan_quantity" label="计划数量" min-width="110" />
            <el-table-column prop="actual_quantity" label="实际数量" min-width="110" />
            <el-table-column prop="good_quantity" label="合格数量" min-width="110" />
            <el-table-column prop="bad_quantity" label="不良数量" min-width="110">
              <template #default="{ row }">
                <span class="bad-quantity">{{ row.bad_quantity }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="workcenter_name" label="工作中心" min-width="130" />
            <el-table-column prop="start_date" label="开始日期" min-width="120" />
            <el-table-column prop="status_name" label="状态" min-width="100">
              <template #default="{ row }">
                <el-tag :type="getProductionStatusType(row.status)">{{ row.status_name }}</el-tag>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-tab-pane>

      <el-tab-pane label="财务收支报表" name="finance">
        <div class="report-container">
          <div class="report-toolbar">
            <el-button type="primary" @click="exportReport('finance')">
              <el-icon><Download /></el-icon>
              导出Excel
            </el-button>
            <el-button @click="printReport">
              <el-icon><Printer /></el-icon>
              打印/PDF
            </el-button>
            <el-button @click="showTemplateDialog('finance')">
              <el-icon><Tickets /></el-icon>
              模板管理
            </el-button>
          </div>
          <el-table :data="reportData" border stripe v-loading="reportLoading">
            <el-table-column prop="payment_no" label="单据编号" min-width="150" />
            <el-table-column prop="type_name" label="类型" min-width="100">
              <template #default="{ row }">
                <el-tag :type="getFinanceType(row.type_name)">{{ row.type_name }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="partner_name" label="往来单位" min-width="150" />
            <el-table-column prop="related_no" label="关联单号" min-width="150" />
            <el-table-column prop="amount" label="金额" min-width="120">
              <template #default="{ row }">
                ¥{{ formatNumber(row.amount) }}
              </template>
            </el-table-column>
            <el-table-column prop="payment_method" label="支付方式" min-width="120" />
            <el-table-column prop="payment_date" label="日期" min-width="120" />
            <el-table-column prop="audited_name" label="审核状态" min-width="100">
              <template #default="{ row }">
                <el-tag :type="row.audited === 1 ? 'success' : 'warning'">{{ row.audited_name }}</el-tag>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-tab-pane>

      <el-tab-pane label="待办预警" name="alerts">
        <div class="alerts-container">
          <div class="alerts-toolbar">
            <el-button type="primary" @click="refreshAlerts">
              <el-icon><Refresh /></el-icon>
              刷新预警
            </el-button>
            <el-select v-model="alertFilter.alertType" placeholder="预警类型" clearable class="filter-select" @change="loadAlerts">
              <el-option label="采购预警" value="purchase" />
              <el-option label="销售预警" value="sales" />
              <el-option label="库存预警" value="inventory" />
              <el-option label="生产预警" value="production" />
              <el-option label="财务预警" value="finance" />
            </el-select>
            <el-select v-model="alertFilter.status" placeholder="处理状态" clearable class="filter-select" @change="loadAlerts">
              <el-option label="待处理" :value="1" />
              <el-option label="已处理" :value="2" />
              <el-option label="已忽略" :value="3" />
            </el-select>
          </div>
          <el-table :data="alerts" border stripe v-loading="alertsLoading">
            <el-table-column width="60" align="center">
              <template #default="{ row }">
                <el-tag :type="getAlertLevelType(row.alert_level)" effect="dark" size="small">
                  {{ getAlertLevelText(row.alert_level) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="alert_type" label="类型" width="100">
              <template #default="{ row }">
                {{ getAlertTypeText(row.alert_type) }}
              </template>
            </el-table-column>
            <el-table-column prop="alert_title" label="标题" min-width="200" />
            <el-table-column prop="alert_content" label="内容" min-width="300" show-overflow-tooltip />
            <el-table-column prop="related_no" label="关联单号" width="150" />
            <el-table-column prop="created_at" label="创建时间" width="180" />
            <el-table-column label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="row.status === 1 ? 'warning' : row.status === 2 ? 'success' : 'info'">
                  {{ row.status === 1 ? '待处理' : row.status === 2 ? '已处理' : '已忽略' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="200" fixed="right">
              <template #default="{ row }">
                <el-button v-if="row.status === 1" size="small" type="success" @click="handleAlert(row, 2)">
                  处理
                </el-button>
                <el-button v-if="row.status === 1" size="small" type="info" @click="handleAlert(row, 3)">
                  忽略
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-tab-pane>
    </el-tabs>

    <el-dialog v-model="saveConditionVisible" title="保存查询条件" width="500px">
      <el-form :model="conditionForm" label-width="100px">
        <el-form-item label="条件名称">
          <el-input v-model="conditionForm.condition_name" placeholder="请输入条件名称" />
        </el-form-item>
        <el-form-item label="报表类型">
          <el-select v-model="conditionForm.report_type" style="width: 100%">
            <el-option label="采购报表" value="purchase" />
            <el-option label="销售报表" value="sales" />
            <el-option label="库存报表" value="inventory" />
            <el-option label="生产报表" value="production" />
            <el-option label="财务报表" value="finance" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="saveConditionVisible = false">取消</el-button>
        <el-button type="primary" @click="saveCondition">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="templateDialogVisible" title="报表模板管理" width="800px">
      <div class="template-toolbar">
        <el-button type="primary" @click="showCreateTemplate = true">新建模板</el-button>
      </div>
      <el-table :data="templates" border stripe v-loading="templatesLoading">
        <el-table-column prop="template_name" label="模板名称" min-width="150" />
        <el-table-column prop="report_type" label="报表类型" width="120">
          <template #default="{ row }">
            {{ getReportTypeText(row.report_type) }}
          </template>
        </el-table-column>
        <el-table-column prop="is_default" label="默认模板" width="100">
          <template #default="{ row }">
            <el-tag v-if="row.is_default" type="success">是</el-tag>
            <span v-else>否</span>
          </template>
        </el-table-column>
        <el-table-column prop="created_at" label="创建时间" width="180" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button size="small" type="primary" @click="applyTemplate(row)">应用</el-button>
            <el-button size="small" @click="setDefaultTemplate(row)">设为默认</el-button>
            <el-button size="small" type="danger" @click="deleteTemplate(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-dialog v-model="showCreateTemplate" title="新建模板" width="500px">
        <el-form :model="templateForm" label-width="100px">
          <el-form-item label="模板名称">
            <el-input v-model="templateForm.template_name" placeholder="请输入模板名称" />
          </el-form-item>
          <el-form-item label="设为默认">
            <el-switch v-model="templateForm.is_default" />
          </el-form-item>
        </el-form>
        <template #footer>
          <el-button @click="showCreateTemplate = false">取消</el-button>
          <el-button type="primary" @click="createTemplate">创建</el-button>
        </template>
      </el-dialog>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, onUnmounted, markRaw, h } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { LineChart, BarChart, PieChart } from 'echarts/charts'
import {
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent,
  DatasetComponent
} from 'echarts/components'
import VChart from 'vue-echarts'
import type { EChartsOption } from 'echarts'
import {
  getDashboardStats,
  getReportData,
  exportToExcel,
  getAlerts,
  refreshAlerts as apiRefreshAlerts,
  handleAlert as apiHandleAlert,
  getReportTemplates,
  createReportTemplate,
  updateReportTemplate,
  deleteReportTemplate,
  getQueryConditions,
  saveQueryCondition,
  deleteQueryCondition
} from '@/api/dashboard'
import { getDeptList } from '@/api/dept'
import { getEmployeeList } from '@/api/employee'
import * as echarts from 'echarts'

use([
  CanvasRenderer,
  LineChart,
  BarChart,
  PieChart,
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent,
  DatasetComponent
])

const router = useRouter()

const currentTime = ref('')
const quickDate = ref('month')
const dateRange = ref<string[]>([])
const activeTab = ref('overview')
const loading = ref(false)
const reportLoading = ref(false)
const alertsLoading = ref(false)
const templatesLoading = ref(false)
const reportData = ref<any[]>([])
const alerts = ref<any[]>([])
const templates = ref<any[]>([])
const savedConditions = ref<any[]>([])
const selectedCondition = ref<number | null>(null)
const saveConditionVisible = ref(false)
const templateDialogVisible = ref(false)
const showCreateTemplate = ref(false)
const currentReportType = ref('')
const deptOptions = ref<any[]>([])
const productOptions = ref<any[]>([])
const employeeOptions = ref<any[]>([])

const filters = reactive({
  startDate: '',
  endDate: '',
  deptId: undefined as number | undefined,
  productId: undefined as number | undefined,
  employeeId: undefined as number | undefined
})

const alertFilter = reactive({
  alertType: '',
  status: undefined as number | undefined,
  alertLevel: undefined as number | undefined
})

const conditionForm = reactive({
  condition_name: '',
  report_type: 'overview'
})

const templateForm = reactive({
  template_name: '',
  template_type: '',
  report_type: '',
  layout_config: {},
  chart_config: {},
  is_default: 0,
  created_by: 1
})

const dashboardData = reactive({
  stats: null as any,
  salesTrend: [] as any[],
  topProducts: [] as any[],
  inventoryByCategory: [] as any[],
  salesByEmployee: [] as any[],
  productionEfficiency: [] as any[],
  monthlyComparison: [] as any[],
  lowStockItems: [] as any[]
})

let timer: number | null = null

const alertCount = computed(() => alerts.value.filter(a => a.status === 1).length)
const urgentCount = computed(() => alerts.value.filter(a => a.status === 1 && a.alert_level === 3).length)
const importantCount = computed(() => alerts.value.filter(a => a.status === 1 && a.alert_level === 2).length)
const netIncome = computed(() => (dashboardData.stats?.total_income || 0) - (dashboardData.stats?.total_expense || 0))

const salesTrendOption = computed<EChartsOption>(() => {
  const data = dashboardData.salesTrend || []
  return {
    tooltip: { trigger: 'axis' },
    legend: { data: ['销售额', '订单数'] },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: { type: 'category', boundaryGap: false, data: data.map((d: any) => d.date).reverse() },
    yAxis: [
      { type: 'value', name: '销售额(元)' },
      { type: 'value', name: '订单数' }
    ],
    series: [
      {
        name: '销售额',
        type: 'line',
        smooth: true,
        data: data.map((d: any) => d.total_amount).reverse(),
        areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(59, 130, 246, 0.3)' },
          { offset: 1, color: 'rgba(59, 130, 246, 0.05)' }
        ]) },
        lineStyle: { color: '#3B82F6', width: 2 },
        itemStyle: { color: '#3B82F6' }
      },
      {
        name: '订单数',
        type: 'line',
        smooth: true,
        yAxisIndex: 1,
        data: data.map((d: any) => d.order_count).reverse(),
        lineStyle: { color: '#10B981', width: 2 },
        itemStyle: { color: '#10B981' }
      }
    ]
  }
})

const monthlyComparisonOption = computed<EChartsOption>(() => {
  const data = dashboardData.monthlyComparison || []
  return {
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    legend: { data: ['销售额', '采购额', '利润'] },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: { type: 'category', data: data.map((d: any) => d.month + '月') },
    yAxis: { type: 'value', name: '金额(元)' },
    series: [
      {
        name: '销售额',
        type: 'bar',
        data: data.map((d: any) => d.sales_amount),
        itemStyle: { color: '#3B82F6' }
      },
      {
        name: '采购额',
        type: 'bar',
        data: data.map((d: any) => d.purchase_amount),
        itemStyle: { color: '#F59E0B' }
      },
      {
        name: '利润',
        type: 'line',
        smooth: true,
        data: data.map((d: any) => d.profit),
        lineStyle: { color: '#10B981', width: 3 },
        itemStyle: { color: '#10B981' }
      }
    ]
  }
})

const topProductsOption = computed<EChartsOption>(() => {
  const data = dashboardData.topProducts || []
  return {
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: { type: 'value', name: '销售额(元)' },
    yAxis: { type: 'category', data: data.map((d: any) => d.product_name).reverse() },
    series: [
      {
        type: 'bar',
        data: data.map((d: any) => d.total_amount).reverse(),
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
            { offset: 0, color: '#8B5CF6' },
            { offset: 1, color: '#3B82F6' }
          ]),
          borderRadius: [0, 4, 4, 0]
        }
      }
    ]
  }
})

const inventoryCategoryOption = computed<EChartsOption>(() => {
  const data = dashboardData.inventoryByCategory || []
  return {
    tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
    legend: { orient: 'vertical', right: '5%', top: 'center' },
    series: [
      {
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['40%', '50%'],
        avoidLabelOverlap: false,
        itemStyle: { borderRadius: 6, borderColor: '#fff', borderWidth: 2 },
        label: { show: false },
        emphasis: { label: { show: true, fontSize: 14, fontWeight: 'bold' } },
        data: data.map((d: any) => ({ value: d.total_cost, name: d.category_name }))
      }
    ]
  }
})

const salesByEmployeeOption = computed<EChartsOption>(() => {
  const data = dashboardData.salesByEmployee || []
  return {
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: { type: 'value', name: '销售额(元)' },
    yAxis: { type: 'category', data: data.map((d: any) => d.emp_name).reverse() },
    series: [
      {
        type: 'bar',
        data: data.map((d: any) => d.total_sales).reverse(),
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
            { offset: 0, color: '#10B981' },
            { offset: 1, color: '#059669' }
          ]),
          borderRadius: [0, 4, 4, 0]
        },
        label: { show: true, position: 'right', formatter: '{c}' }
      }
    ]
  }
})

const productionEfficiencyOption = computed<EChartsOption>(() => {
  const data = dashboardData.productionEfficiency || []
  return {
    tooltip: { trigger: 'axis' },
    legend: { data: ['计划数量', '合格数量', '效率%'] },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: { type: 'category', data: data.map((d: any) => d.workcenter_name) },
    yAxis: [
      { type: 'value', name: '数量' },
      { type: 'value', name: '效率(%)', max: 100 }
    ],
    series: [
      {
        name: '计划数量',
        type: 'bar',
        data: data.map((d: any) => d.plan_quantity),
        itemStyle: { color: '#3B82F6' }
      },
      {
        name: '合格数量',
        type: 'bar',
        data: data.map((d: any) => d.good_quantity),
        itemStyle: { color: '#10B981' }
      },
      {
        name: '效率%',
        type: 'line',
        yAxisIndex: 1,
        data: data.map((d: any) => d.efficiency_rate),
        lineStyle: { color: '#F59E0B', width: 2 },
        itemStyle: { color: '#F59E0B' }
      }
    ]
  }
})

function updateTime() {
  const now = new Date()
  currentTime.value = now.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    weekday: 'long'
  })
}

function formatNumber(num: number): string {
  if (num === null || num === undefined) return '0'
  return Number(num).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function handleQuickDateChange(value: string) {
  const now = new Date()
  let start = new Date()
  const end = new Date()

  switch (value) {
    case 'today':
      start = new Date(now.getFullYear(), now.getMonth(), now.getDate())
      break
    case 'week':
      start.setDate(now.getDate() - now.getDay())
      break
    case 'month':
      start = new Date(now.getFullYear(), now.getMonth(), 1)
      break
    case 'quarter':
      const quarter = Math.floor(now.getMonth() / 3)
      start = new Date(now.getFullYear(), quarter * 3, 1)
      break
    case 'year':
      start = new Date(now.getFullYear(), 0, 1)
      break
  }

  dateRange.value = [
    start.toISOString().split('T')[0],
    end.toISOString().split('T')[0]
  ]

  filters.startDate = dateRange.value[0]
  filters.endDate = dateRange.value[1]

  loadData()
}

async function loadOptions() {
  try {
    const [depts, emps] = await Promise.all([
      getDeptList(),
      getEmployeeList()
    ])
    deptOptions.value = (depts as any).data || []
    employeeOptions.value = (emps as any).data || []
  } catch (e) {
    console.error('加载选项失败', e)
  }
}

async function loadData() {
  if (dateRange.value && dateRange.value.length === 2) {
    filters.startDate = dateRange.value[0]
    filters.endDate = dateRange.value[1]
  }

  loading.value = true
  try {
    const res: any = await getDashboardStats(filters)
    const data = res.data
    Object.assign(dashboardData, data)
  } catch (e) {
    ElMessage.error('加载数据失败')
  } finally {
    loading.value = false
  }
}

async function loadReportData(type: string) {
  reportLoading.value = true
  try {
    const res: any = await getReportData(type, filters)
    reportData.value = res.data || []
  } catch (e) {
    ElMessage.error('加载报表数据失败')
  } finally {
    reportLoading.value = false
  }
}

async function loadAlerts() {
  alertsLoading.value = true
  try {
    const res: any = await getAlerts(alertFilter)
    alerts.value = res.data || []
  } catch (e) {
    ElMessage.error('加载预警数据失败')
  } finally {
    alertsLoading.value = false
  }
}

async function refreshAlerts() {
  try {
    await apiRefreshAlerts()
    ElMessage.success('预警刷新成功')
    loadAlerts()
  } catch (e) {
    ElMessage.error('刷新预警失败')
  }
}

async function handleAlert(row: any, status: number) {
  try {
    await ElMessageBox.confirm(
      status === 2 ? '确定要标记为已处理吗？' : '确定要忽略此预警吗？',
      '确认操作',
      { type: 'warning' }
    )
    await apiHandleAlert(row.id, status)
    ElMessage.success('操作成功')
    loadAlerts()
  } catch (e: any) {
    if (e !== 'cancel') {
      ElMessage.error('操作失败')
    }
  }
}

async function exportReport(type: string) {
  try {
    const res: any = await exportToExcel(type, filters)
    const blob = new Blob([res], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${type}_report_${Date.now()}.xlsx`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
    ElMessage.success('导出成功')
  } catch (e) {
    ElMessage.error('导出失败')
  }
}

function printReport() {
  window.print()
}

function exportChartExcel(chartType: string) {
  ElMessage.info('图表数据已包含在综合报表导出中')
}

function handleTabChange(tab: string) {
  if (['purchase', 'sales', 'inventory', 'production', 'finance'].includes(tab)) {
    currentReportType.value = tab
    loadReportData(tab)
    loadSavedConditions(tab)
    loadTemplates(tab)
  } else if (tab === 'alerts') {
    loadAlerts()
  }
}

function refreshData() {
  loadData()
  if (activeTab.value === 'alerts') {
    loadAlerts()
  } else if (['purchase', 'sales', 'inventory', 'production', 'finance'].includes(activeTab.value)) {
    loadReportData(activeTab.value)
  }
}

function showSaveConditionDialog() {
  conditionForm.report_type = activeTab.value
  saveConditionVisible.value = true
}

async function saveCondition() {
  if (!conditionForm.condition_name) {
    ElMessage.warning('请输入条件名称')
    return
  }
  try {
    await saveQueryCondition({
      condition_name: conditionForm.condition_name,
      report_type: conditionForm.report_type,
      condition_data: { ...filters },
      created_by: 1
    })
    ElMessage.success('保存成功')
    saveConditionVisible.value = false
    conditionForm.condition_name = ''
    loadSavedConditions(conditionForm.report_type)
  } catch (e) {
    ElMessage.error('保存失败')
  }
}

async function loadSavedConditions(reportType: string) {
  try {
    const res: any = await getQueryConditions(reportType, 1)
    savedConditions.value = res.data || []
  } catch (e) {
    console.error('加载保存的条件失败', e)
  }
}

function applyCondition(conditionId: number) {
  const condition = savedConditions.value.find(c => c.id === conditionId)
  if (condition && condition.condition_data) {
    const data = typeof condition.condition_data === 'string'
      ? JSON.parse(condition.condition_data)
      : condition.condition_data
    Object.assign(filters, data)
    if (data.startDate && data.endDate) {
      dateRange.value = [data.startDate, data.endDate]
    }
    refreshData()
  }
}

function showTemplateDialog(type: string) {
  currentReportType.value = type
  templateForm.template_type = type
  templateForm.report_type = type
  templateDialogVisible.value = true
  loadTemplates(type)
}

async function loadTemplates(type: string) {
  templatesLoading.value = true
  try {
    const res: any = await getReportTemplates(type, 1)
    templates.value = res.data || []
  } catch (e) {
    ElMessage.error('加载模板失败')
  } finally {
    templatesLoading.value = false
  }
}

async function createTemplate() {
  if (!templateForm.template_name) {
    ElMessage.warning('请输入模板名称')
    return
  }
  try {
    await createReportTemplate({
      ...templateForm,
      layout_config: {},
      chart_config: {}
    })
    ElMessage.success('创建成功')
    showCreateTemplate.value = false
    templateForm.template_name = ''
    loadTemplates(currentReportType.value)
  } catch (e) {
    ElMessage.error('创建失败')
  }
}

function applyTemplate(template: any) {
  ElMessage.success(`已应用模板: ${template.template_name}`)
  templateDialogVisible.value = false
}

async function setDefaultTemplate(template: any) {
  try {
    await updateReportTemplate(template.id, { is_default: 1 })
    ElMessage.success('设置成功')
    loadTemplates(currentReportType.value)
  } catch (e) {
    ElMessage.error('设置失败')
  }
}

async function deleteTemplate(template: any) {
  try {
    await ElMessageBox.confirm('确定要删除此模板吗？', '确认删除', { type: 'warning' })
    await deleteReportTemplate(template.id)
    ElMessage.success('删除成功')
    loadTemplates(currentReportType.value)
  } catch (e: any) {
    if (e !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

function getStatusType(status: number): string {
  const types: Record<number, string> = {
    1: 'warning', 2: 'success', 3: 'primary', 4: 'primary', 5: 'success', 6: 'info'
  }
  return types[status] || 'info'
}

function getProductionStatusType(status: number): string {
  const types: Record<number, string> = {
    1: 'info', 2: 'primary', 3: 'success', 4: 'warning', 5: 'danger'
  }
  return types[status] || 'info'
}

function getFinanceType(type: string): string {
  const types: Record<string, string> = {
    '收款': 'success', '预收': 'success', '付款': 'danger', '预付': 'danger', '其他': 'info'
  }
  return types[type] || 'info'
}

function getAlertLevelType(level: number): string {
  const types: Record<number, string> = { 1: 'info', 2: 'warning', 3: 'danger' }
  return types[level] || 'info'
}

function getAlertLevelText(level: number): string {
  const texts: Record<number, string> = { 1: '普通', 2: '重要', 3: '紧急' }
  return texts[level] || '普通'
}

function getAlertTypeText(type: string): string {
  const texts: Record<string, string> = {
    purchase: '采购', sales: '销售', inventory: '库存', production: '生产', finance: '财务'
  }
  return texts[type] || type
}

function getReportTypeText(type: string): string {
  const texts: Record<string, string> = {
    purchase: '采购报表', sales: '销售报表', inventory: '库存报表',
    production: '生产报表', finance: '财务报表'
  }
  return texts[type] || type
}

onMounted(() => {
  updateTime()
  timer = window.setInterval(updateTime, 1000)
  handleQuickDateChange('month')
  loadOptions()
})

onUnmounted(() => {
  if (timer) {
    clearInterval(timer)
  }
})
</script>

<style scoped lang="scss">
.bigscreen-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #0c1929 0%, #1a2a4a 50%, #0c1929 100%);
  padding: 20px;
  color: #fff;

  .bigscreen-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 16px 24px;
    background: rgba(255, 255, 255, 0.05);
    border-radius: 12px;
    margin-bottom: 20px;
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255, 255, 255, 0.1);

    .header-left {
      .title {
        font-size: 28px;
        font-weight: 700;
        margin: 0;
        background: linear-gradient(90deg, #60a5fa, #a78bfa, #f472b6);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
      }

      .subtitle {
        font-size: 14px;
        color: rgba(255, 255, 255, 0.6);
        margin-left: 16px;
      }
    }

    .header-center {
      display: flex;
      gap: 12px;
      align-items: center;

      .quick-select,
      .date-picker,
      .filter-select {
        width: 160px;
      }

      .date-picker {
        width: 280px;
      }
    }

    .header-right {
      display: flex;
      gap: 12px;
      align-items: center;

      .condition-select {
        width: 180px;
      }
    }
  }

  .stat-cards {
    display: grid;
    grid-template-columns: repeat(6, 1fr);
    gap: 16px;
    margin-bottom: 20px;

    .stat-card {
      padding: 20px;
      border-radius: 12px;
      background: linear-gradient(135deg, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.05) 100%);
      border: 1px solid rgba(255, 255, 255, 0.1);
      display: flex;
      align-items: center;
      gap: 16px;
      transition: all 0.3s ease;
      position: relative;
      overflow: hidden;

      &::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        width: 4px;
        height: 100%;
      }

      &:hover {
        transform: translateY(-4px);
        box-shadow: 0 12px 32px rgba(0, 0, 0, 0.3);
      }

      &.revenue::before { background: linear-gradient(180deg, #3b82f6, #1d4ed8); }
      &.order::before { background: linear-gradient(180deg, #10b981, #059669); }
      &.inventory::before { background: linear-gradient(180deg, #f59e0b, #d97706); }
      &.alert::before { background: linear-gradient(180deg, #ef4444, #dc2626); }
      &.production::before { background: linear-gradient(180deg, #8b5cf6, #7c3aed); }
      &.finance::before { background: linear-gradient(180deg, #06b6d4, #0891b2); }

      .stat-icon {
        width: 64px;
        height: 64px;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: rgba(255, 255, 255, 0.1);
        flex-shrink: 0;
      }

      &.revenue .stat-icon { background: rgba(59, 130, 246, 0.2); color: #60a5fa; }
      &.order .stat-icon { background: rgba(16, 185, 129, 0.2); color: #34d399; }
      &.inventory .stat-icon { background: rgba(245, 158, 11, 0.2); color: #fbbf24; }
      &.alert .stat-icon { background: rgba(239, 68, 68, 0.2); color: #f87171; }
      &.production .stat-icon { background: rgba(139, 92, 246, 0.2); color: #a78bfa; }
      &.finance .stat-icon { background: rgba(6, 182, 212, 0.2); color: #22d3ee; }

      .stat-info {
        flex: 1;
        min-width: 0;

        .stat-label {
          font-size: 13px;
          color: rgba(255, 255, 255, 0.6);
          margin: 0 0 6px 0;
        }

        .stat-value {
          font-size: 26px;
          font-weight: 700;
          margin: 0 0 6px 0;
          line-height: 1.2;

          &.positive { color: #34d399; }
          &.negative { color: #f87171; }
        }

        .stat-sub {
          font-size: 12px;
          color: rgba(255, 255, 255, 0.5);
          margin: 0;

          .urgent { color: #f87171; margin-right: 12px; }
          .important { color: #fbbf24; }
        }
      }
    }
  }

  .main-tabs {
    :deep(.el-tabs__nav-wrap::after) {
      background-color: rgba(255, 255, 255, 0.1);
    }

    :deep(.el-tabs__item) {
      color: rgba(255, 255, 255, 0.6);
      font-size: 15px;
      height: 48px;
      line-height: 48px;
    }

    :deep(.el-tabs__item.is-active) {
      color: #60a5fa;
    }

    :deep(.el-tabs__active-bar) {
      background-color: #60a5fa;
      height: 3px;
    }

    :deep(.el-tabs__content) {
      padding-top: 16px;
    }
  }

  .charts-row {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 16px;
    margin-bottom: 16px;

    .chart-card {
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 12px;
      overflow: hidden;

      :deep(.el-card__header) {
        padding: 16px 20px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
      }

      :deep(.el-card__body) {
        padding: 16px;
      }

      .card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 16px;
        font-weight: 600;
        color: rgba(255, 255, 255, 0.9);
      }

      .chart {
        height: 320px;
        width: 100%;
      }
    }
  }

  .report-container,
  .alerts-container {
    background: rgba(255, 255, 255, 0.03);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 12px;
    padding: 20px;

    .report-toolbar,
    .alerts-toolbar {
      display: flex;
      gap: 12px;
      margin-bottom: 16px;

      .filter-select {
        width: 150px;
      }
    }

    :deep(.el-table) {
      background: transparent;

      th.el-table__cell {
        background: rgba(255, 255, 255, 0.05) !important;
        color: rgba(255, 255, 255, 0.9);
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
      }

      td.el-table__cell {
        background: transparent;
        color: rgba(255, 255, 255, 0.7);
        border-bottom: 1px solid rgba(255, 255, 255, 0.05);
      }

      tr:hover > td {
        background: rgba(255, 255, 255, 0.05) !important;
      }

      .low-stock {
        color: #f87171;
        font-weight: 600;
      }

      .bad-quantity {
        color: #f87171;
      }
    }
  }

  .template-toolbar {
    margin-bottom: 16px;
  }

  :deep(.el-dialog) {
    background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
    border: 1px solid rgba(255, 255, 255, 0.1);

    .el-dialog__header {
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    }

    .el-dialog__title {
      color: #fff;
    }

    .el-dialog__close {
      color: rgba(255, 255, 255, 0.6);
    }

    .el-form-item__label {
      color: rgba(255, 255, 255, 0.8);
    }

    .el-table {
      background: transparent;

      th.el-table__cell {
        background: rgba(255, 255, 255, 0.05) !important;
        color: rgba(255, 255, 255, 0.9);
      }

      td.el-table__cell {
        background: transparent;
        color: rgba(255, 255, 255, 0.7);
      }
    }
  }
}

@media (max-width: 1600px) {
  .bigscreen-container {
    .stat-cards {
      grid-template-columns: repeat(3, 1fr);
    }
  }
}

@media (max-width: 1200px) {
  .bigscreen-container {
    .stat-cards {
      grid-template-columns: repeat(2, 1fr);
    }

    .charts-row {
      grid-template-columns: 1fr;
    }
  }
}
</style>
