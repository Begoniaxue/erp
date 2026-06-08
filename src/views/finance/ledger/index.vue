<template>
  <div class="finance-container">
    <div class="toolbar">
      <div class="search-group">
        <el-input
          v-model="searchKey"
          placeholder="搜索摘要/往来单位"
          clearable
          style="width: 240px"
          :prefix-icon="Search"
          @clear="loadData"
          @keyup.enter="loadData"
        />
        <el-select v-model="typeFilter" placeholder="收支类型" clearable style="width: 140px" @change="loadData">
          <el-option label="收入" :value="1" />
          <el-option label="支出" :value="2" />
        </el-select>
        <el-select v-model="categoryFilter" placeholder="收支分类" clearable style="width: 160px" @change="loadData">
          <el-option v-for="cat in categories" :key="cat.id" :label="cat.name" :value="cat.id" />
        </el-select>
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="YYYY-MM-DD"
          style="width: 260px"
          @change="loadData"
        />
      </div>
      <div class="summary-bar">
        <span class="summary-item">
          <span class="label">总收入:</span>
          <span class="income">¥{{ formatNumber(summary.income) }}</span>
        </span>
        <span class="summary-item">
          <span class="label">总支出:</span>
          <span class="expense">¥{{ formatNumber(summary.expense) }}</span>
        </span>
        <span class="summary-item">
          <span class="label">净收入:</span>
          <span :class="summary.balance >= 0 ? 'income' : 'expense'">¥{{ formatNumber(summary.balance) }}</span>
        </span>
      </div>
    </div>

    <el-table :data="filteredList" border stripe row-key="id" v-loading="loading" show-summary :summary-method="getSummaries">
      <el-table-column prop="ledger_date" label="日期" width="120" />
      <el-table-column prop="type" label="类型" width="80" align="center">
        <template #default="{ row }">
          <el-tag :type="row.type === 1 ? 'success' : 'warning'" effect="dark">{{ row.type === 1 ? '收入' : '支出' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="category_name" label="分类" width="120" />
      <el-table-column prop="summary" label="摘要" min-width="180" />
      <el-table-column prop="partner" label="往来单位" min-width="140" />
      <el-table-column prop="related_no" label="关联单据" width="160" />
      <el-table-column prop="income" label="收入金额" width="140" align="right">
        <template #default="{ row }">
          <span v-if="row.type === 1" class="income">¥{{ formatNumber(row.amount) }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="expense" label="支出金额" width="140" align="right">
        <template #default="{ row }">
          <span v-if="row.type === 2" class="expense">¥{{ formatNumber(row.amount) }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="balance" label="余额" width="140" align="right">
        <template #default="{ row }">¥{{ formatNumber(row.balance) }}</template>
      </el-table-column>
      <el-table-column prop="operator" label="经办人" width="100" />
      <el-table-column prop="remark" label="备注" min-width="140" show-overflow-tooltip />
    </el-table>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Search } from '@element-plus/icons-vue'
import { getLedgerList } from '@/api/finance'

interface LedgerItem {
  id: number
  ledger_date: string
  type: number
  category_id: number
  category_name: string
  summary: string
  partner: string
  related_no: string
  amount: number
  balance: number
  operator: string
  remark: string
}

interface CategoryItem {
  id: number
  name: string
  type: number
}

const loading = ref(false)
const searchKey = ref('')
const typeFilter = ref<number | null>(null)
const categoryFilter = ref<number | null>(null)
const dateRange = ref<string[]>([])

const list = ref<LedgerItem[]>([])

const categories: CategoryItem[] = [
  { id: 1, name: '销售收入', type: 1 },
  { id: 2, name: '服务收入', type: 1 },
  { id: 3, name: '其他收入', type: 1 },
  { id: 4, name: '采购支出', type: 2 },
  { id: 5, name: '人力成本', type: 2 },
  { id: 6, name: '运营费用', type: 2 },
  { id: 7, name: '办公费用', type: 2 },
  { id: 8, name: '差旅费', type: 2 },
  { id: 9, name: '其他支出', type: 2 },
]

const summary = reactive({
  income: 0,
  expense: 0,
  balance: 0,
})

const filteredList = computed(() => {
  let result = list.value
  if (searchKey.value) {
    result = result.filter(
      r => r.summary.includes(searchKey.value) || r.partner.includes(searchKey.value)
    )
  }
  if (typeFilter.value !== null) {
    result = result.filter(r => r.type === typeFilter.value)
  }
  if (categoryFilter.value !== null) {
    result = result.filter(r => r.category_id === categoryFilter.value)
  }
  summary.income = result.filter(r => r.type === 1).reduce((s, r) => s + r.amount, 0)
  summary.expense = result.filter(r => r.type === 2).reduce((s, r) => s + r.amount, 0)
  summary.balance = summary.income - summary.expense
  return result
})

function formatNumber(num: number): string {
  return (num || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function getSummaries(param: any) {
  const { columns, data } = param
  const sums: any[] = []
  columns.forEach((column: any, index: number) => {
    if (index === 0) {
      sums[index] = '合计'
      return
    }
    if (column.property === 'income') {
      const values = data.map((item: LedgerItem) => item.type === 1 ? Number(item.amount) : 0)
      sums[index] = `¥${formatNumber(values.reduce((sum: number, val: number) => sum + val, 0))}`
      return
    }
    if (column.property === 'expense') {
      const values = data.map((item: LedgerItem) => item.type === 2 ? Number(item.amount) : 0)
      sums[index] = `¥${formatNumber(values.reduce((sum: number, val: number) => sum + val, 0))}`
      return
    }
    if (column.property === 'balance') {
      const income = data.filter((r: LedgerItem) => r.type === 1).reduce((s: number, r: LedgerItem) => s + r.amount, 0)
      const expense = data.filter((r: LedgerItem) => r.type === 2).reduce((s: number, r: LedgerItem) => s + r.amount, 0)
      sums[index] = `¥${formatNumber(income - expense)}`
      return
    }
    sums[index] = ''
  })
  return sums
}

async function loadData() {
  loading.value = true
  try {
    const res: any = await getLedgerList()
    list.value = res.data || mockData
  } catch {
    list.value = mockData
  } finally {
    loading.value = false
  }
}

const mockData: LedgerItem[] = [
  { id: 1, ledger_date: '2024-01-02', type: 2, category_id: 7, category_name: '办公费用', summary: '采购办公文具', partner: '办公文具店', related_no: 'DE202401001', amount: 580, balance: 99420, operator: '王出纳', remark: '' },
  { id: 2, ledger_date: '2024-01-05', type: 2, category_id: 6, category_name: '运营费用', summary: '支付1月办公室电费', partner: '国家电网', related_no: 'DE202401002', amount: 2850, balance: 96570, operator: '王出纳', remark: '' },
  { id: 3, ledger_date: '2024-01-08', type: 1, category_id: 1, category_name: '销售收入', summary: '收到销售货款', partner: '广州电子有限公司', related_no: 'PAY202401003', amount: 120000, balance: 216570, operator: '张经理', remark: '' },
  { id: 4, ledger_date: '2024-01-10', type: 2, category_id: 6, category_name: '运营费用', summary: '支付Q1物业费', partner: '物业公司', related_no: 'DE202401003', amount: 15000, balance: 201570, operator: '王出纳', remark: '' },
  { id: 5, ledger_date: '2024-01-15', type: 2, category_id: 4, category_name: '采购支出', summary: '支付原材料货款', partner: '原材料供应商A', related_no: 'PAY202401002', amount: 15000, balance: 186570, operator: '李会计', remark: '分期付款首期' },
  { id: 6, ledger_date: '2024-01-15', type: 2, category_id: 8, category_name: '差旅费', summary: '张三北京出差报销', partner: '-', related_no: 'EXP202401001', amount: 3500, balance: 183070, operator: '李会计', remark: '' },
  { id: 7, ledger_date: '2024-01-18', type: 1, category_id: 1, category_name: '销售收入', summary: '收到销售货款', partner: '北京科技有限公司', related_no: 'PAY202401001', amount: 20000, balance: 203070, operator: '张经理', remark: '首付款' },
  { id: 8, ledger_date: '2024-01-20', type: 2, category_id: 6, category_name: '运营费用', summary: '支付本月快递费', partner: '顺丰快递', related_no: 'DE202401004', amount: 420, balance: 202650, operator: '行政小李', remark: '日常寄件' },
  { id: 9, ledger_date: '2024-01-22', type: 2, category_id: 8, category_name: '差旅费', summary: '李四业务招待费报销', partner: '-', related_no: 'EXP202401002', amount: 1280, balance: 201370, operator: '李会计', remark: '' },
  { id: 10, ledger_date: '2024-01-25', type: 1, category_id: 2, category_name: '服务收入', summary: '收到技术服务费', partner: '深圳创新科技', related_no: '', amount: 35000, balance: 236370, operator: '张经理', remark: '' },
]

onMounted(() => {
  loadData()
})
</script>

<style scoped>
.finance-container {
  padding: 20px;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  flex-wrap: wrap;
  gap: 12px;
}

.search-group {
  display: flex;
  gap: 12px;
  align-items: center;
  flex-wrap: wrap;
}

.summary-bar {
  display: flex;
  gap: 24px;
  padding: 10px 16px;
  background: #f5f7fa;
  border-radius: 6px;
}

.summary-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
}

.summary-item .label {
  color: #909399;
}

.income {
  color: #67c23a;
  font-weight: 600;
}

.expense {
  color: #f56c6c;
  font-weight: 600;
}
</style>
