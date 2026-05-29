<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  loginLogList,
  deleteLoginLog,
  cleanLoginLog,
  exportLoginLog
} from '@/api/monitor/log'
import type { LoginLogItem } from '@shared/types'
import { LogStatusEnum } from '@shared/enums'

const loading = ref(false)
const selectedIds = ref<number[]>([])

const searchForm = reactive({
  username: '',
  status: '',
  dateRange: [] as string[]
})

const searchFields = [
  { prop: 'username', label: '用户名', type: 'input' as const, placeholder: '请输入用户名' },
  {
    prop: 'status',
    label: '状态',
    type: 'select' as const,
    options: [
      { label: '成功', value: LogStatusEnum.SUCCESS },
      { label: '失败', value: LogStatusEnum.FAILURE }
    ]
  },
  { prop: 'dateRange', label: '登录时间', type: 'datetimerange' as const }
]

const tableData = ref<LoginLogItem[]>([])
const total = ref(0)
const pageNum = ref(1)
const pageSize = ref(10)

const columns = [
  { prop: 'id', label: 'ID', width: '80', align: 'center' as const },
  { prop: 'username', label: '用户名', width: '120', align: 'center' as const },
  { prop: 'ip', label: 'IP地址', width: '130', align: 'center' as const },
  { prop: 'location', label: '登录地点', width: '120', align: 'center' as const },
  { prop: 'os', label: '操作系统', width: '150', align: 'center' as const },
  { prop: 'browser', label: '浏览器', width: '150', align: 'center' as const },
  {
    prop: 'status',
    label: '状态',
    width: '100',
    align: 'center' as const,
    slot: 'status'
  },
  { prop: 'loginTime', label: '登录时间', width: '180', align: 'center' as const },
  {
    prop: 'action',
    label: '操作',
    width: '120',
    align: 'center' as const,
    fixed: 'right' as const,
    slot: 'action'
  }
]

const statistics = computed(() => {
  const successCount = tableData.value.filter((item) => item.status === LogStatusEnum.SUCCESS).length
  const failureCount = tableData.value.filter((item) => item.status === LogStatusEnum.FAILURE).length
  return {
    total: total.value,
    success: successCount,
    failure: failureCount,
    successRate: total.value > 0 ? ((successCount / total.value) * 100).toFixed(2) + '%' : '0%'
  }
})

const getStatusTagType = (status: number) => {
  return status === LogStatusEnum.SUCCESS ? 'success' : 'danger'
}

const getStatusText = (status: number) => {
  return status === LogStatusEnum.SUCCESS ? '成功' : '失败'
}

const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      pageNum: pageNum.value,
      pageSize: pageSize.value,
      ...searchForm
    }
    const res = await loginLogList(params)
    tableData.value = res.list
    total.value = res.total
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pageNum.value = 1
  fetchData()
}

const handleReset = () => {
  searchForm.username = ''
  searchForm.status = ''
  searchForm.dateRange = []
  pageNum.value = 1
  fetchData()
}

const handlePageChange = (page: number) => {
  pageNum.value = page
  fetchData()
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  pageNum.value = 1
  fetchData()
}

const handleSelectionChange = (selection: any[]) => {
  selectedIds.value = selection.map((item) => item.id)
}

const handleDelete = async (row: LoginLogItem) => {
  try {
    await ElMessageBox.confirm('确定要删除这条日志吗？', '提示', {
      type: 'warning'
    })
    await deleteLoginLog([row.id])
    ElMessage.success('删除成功')
    fetchData()
  } catch {
    // user cancelled
  }
}

const handleBatchDelete = async () => {
  if (selectedIds.value.length === 0) {
    ElMessage.warning('请选择要删除的日志')
    return
  }
  try {
    await ElMessageBox.confirm(`确定要删除选中的${selectedIds.value.length}条日志吗？`, '提示', {
      type: 'warning'
    })
    await deleteLoginLog(selectedIds.value)
    ElMessage.success('批量删除成功')
    fetchData()
  } catch {
    // user cancelled
  }
}

const handleClean = async () => {
  try {
    await ElMessageBox.confirm('确定要清空所有登录日志吗？此操作不可恢复！', '警告', {
      type: 'error',
      confirmButtonText: '确认清空'
    })
    await cleanLoginLog()
    ElMessage.success('清空成功')
    fetchData()
  } catch {
    // user cancelled
  }
}

const handleExport = () => {
  exportLoginLog(searchForm)
}

onMounted(() => {
  fetchData()
})
</script>

<template>
  <div class="page-container">
    <div class="stats-row">
      <div class="stat-item">
        <div class="stat-label">总记录数</div>
        <div class="stat-value">{{ statistics.total }}</div>
      </div>
      <div class="stat-item success">
        <div class="stat-label">登录成功</div>
        <div class="stat-value">{{ statistics.success }}</div>
      </div>
      <div class="stat-item danger">
        <div class="stat-label">登录失败</div>
        <div class="stat-value">{{ statistics.failure }}</div>
      </div>
      <div class="stat-item warning">
        <div class="stat-label">成功率</div>
        <div class="stat-value">{{ statistics.successRate }}</div>
      </div>
    </div>

    <BaseSearchForm
      :fields="searchFields"
      v-model="searchForm"
      @search="handleSearch"
      @reset="handleReset"
    />

    <div class="toolbar">
      <el-button type="danger" :disabled="selectedIds.length === 0" @click="handleBatchDelete">
        <el-icon><Delete /></el-icon>
        批量删除
      </el-button>
      <el-button type="warning" @click="handleClean">
        <el-icon><DeleteFilled /></el-icon>
        清空日志
      </el-button>
      <el-button type="success" @click="handleExport">
        <el-icon><Download /></el-icon>
        导出
      </el-button>
    </div>

    <BaseTable
      :columns="columns"
      :data="tableData"
      :loading="loading"
      :pagination="true"
      :total="total"
      v-model:pageNum="pageNum"
      v-model:pageSize="pageSize"
      :page-sizes="[10, 20, 50, 100]"
      :show-index="true"
      :show-selection="true"
      @page-change="handlePageChange"
      @size-change="handleSizeChange"
      @selection-change="handleSelectionChange"
    >
      <template #status="{ row }">
        <el-tag :type="getStatusTagType(row.status)" size="small">
          {{ getStatusText(row.status) }}
        </el-tag>
      </template>

      <template #action="{ row }">
        <el-button type="danger" link size="small" @click="handleDelete(row)">
          删除
        </el-button>
      </template>
    </BaseTable>
  </div>
</template>

<style lang="scss" scoped>
.page-container {
  .stats-row {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 16px;
    margin-bottom: 16px;
  }

  .stat-item {
    background: #fff;
    border-radius: 8px;
    padding: 20px;
    text-align: center;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
    border-top: 4px solid #409eff;

    &.success {
      border-top-color: #67c23a;
      .stat-value {
        color: #67c23a;
      }
    }

    &.danger {
      border-top-color: #f56c6c;
      .stat-value {
        color: #f56c6c;
      }
    }

    &.warning {
      border-top-color: #e6a23c;
      .stat-value {
        color: #e6a23c;
      }
    }

    .stat-label {
      font-size: 14px;
      color: #666;
      margin-bottom: 8px;
    }

    .stat-value {
      font-size: 28px;
      font-weight: 700;
      color: #409eff;
    }
  }

  .toolbar {
    display: flex;
    gap: 12px;
    margin-bottom: 16px;
  }
}
</style>
