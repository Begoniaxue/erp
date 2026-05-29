<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  operationLogList,
  deleteOperationLog,
  cleanOperationLog,
  exportOperationLog
} from '@/api/monitor/log'
import type { OperationLogItem } from '@shared/types'
import { LogStatusEnum } from '@shared/enums'

const loading = ref(false)
const detailVisible = ref(false)
const currentLog = ref<OperationLogItem | null>(null)
const selectedIds = ref<number[]>([])

const searchForm = reactive({
  module: '',
  operatorName: '',
  status: '',
  dateRange: [] as string[]
})

const searchFields = [
  { prop: 'module', label: '模块', type: 'input' as const, placeholder: '请输入模块名称' },
  { prop: 'operatorName', label: '操作人', type: 'input' as const, placeholder: '请输入操作人' },
  {
    prop: 'status',
    label: '状态',
    type: 'select' as const,
    options: [
      { label: '成功', value: LogStatusEnum.SUCCESS },
      { label: '失败', value: LogStatusEnum.FAILURE }
    ]
  },
  { prop: 'dateRange', label: '操作时间', type: 'datetimerange' as const }
]

const tableData = ref<OperationLogItem[]>([])
const total = ref(0)
const pageNum = ref(1)
const pageSize = ref(10)

const columns = [
  { prop: 'id', label: 'ID', width: '80', align: 'center' as const },
  { prop: 'module', label: '模块', width: '120', align: 'center' as const },
  { prop: 'description', label: '操作描述', minWidth: '200', align: 'center' as const },
  { prop: 'type', label: '操作类型', width: '100', align: 'center' as const },
  { prop: 'method', label: '请求方法', width: '120', align: 'center' as const },
  { prop: 'operatorName', label: '操作人', width: '100', align: 'center' as const },
  { prop: 'ip', label: 'IP地址', width: '130', align: 'center' as const },
  { prop: 'location', label: '操作地点', width: '120', align: 'center' as const },
  { prop: 'costTime', label: '耗时(ms)', width: '100', align: 'center' as const },
  {
    prop: 'status',
    label: '状态',
    width: '100',
    align: 'center' as const,
    slot: 'status'
  },
  { prop: 'createTime', label: '操作时间', width: '180', align: 'center' as const },
  {
    prop: 'action',
    label: '操作',
    width: '150',
    align: 'center' as const,
    fixed: 'right' as const,
    slot: 'action'
  }
]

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
    const res = await operationLogList(params)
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
  searchForm.module = ''
  searchForm.operatorName = ''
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

const handleDetail = (row: OperationLogItem) => {
  currentLog.value = row
  detailVisible.value = true
}

const handleDelete = async (row: OperationLogItem) => {
  try {
    await ElMessageBox.confirm('确定要删除这条日志吗？', '提示', {
      type: 'warning'
    })
    await deleteOperationLog([row.id])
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
    await deleteOperationLog(selectedIds.value)
    ElMessage.success('批量删除成功')
    fetchData()
  } catch {
    // user cancelled
  }
}

const handleClean = async () => {
  try {
    await ElMessageBox.confirm('确定要清空所有操作日志吗？此操作不可恢复！', '警告', {
      type: 'error',
      confirmButtonText: '确认清空'
    })
    await cleanOperationLog()
    ElMessage.success('清空成功')
    fetchData()
  } catch {
    // user cancelled
  }
}

const handleExport = () => {
  exportOperationLog(searchForm)
}

const formatJson = (json: string) => {
  try {
    return JSON.stringify(JSON.parse(json), null, 2)
  } catch {
    return json
  }
}

onMounted(() => {
  fetchData()
})
</script>

<template>
  <div class="page-container">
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
        <el-button type="primary" link size="small" @click="handleDetail(row)">
          详情
        </el-button>
        <el-button type="danger" link size="small" @click="handleDelete(row)">
          删除
        </el-button>
      </template>
    </BaseTable>

    <BaseDialog
      v-model="detailVisible"
      title="日志详情"
      width="800px"
      :show-confirm="false"
    >
      <el-descriptions v-if="currentLog" :column="2" border>
        <el-descriptions-item label="ID">{{ currentLog.id }}</el-descriptions-item>
        <el-descriptions-item label="模块">{{ currentLog.module }}</el-descriptions-item>
        <el-descriptions-item label="操作描述">{{ currentLog.description }}</el-descriptions-item>
        <el-descriptions-item label="操作类型">{{ currentLog.type }}</el-descriptions-item>
        <el-descriptions-item label="请求方法">{{ currentLog.method }}</el-descriptions-item>
        <el-descriptions-item label="操作人">{{ currentLog.operatorName }}</el-descriptions-item>
        <el-descriptions-item label="IP地址">{{ currentLog.ip }}</el-descriptions-item>
        <el-descriptions-item label="操作地点">{{ currentLog.location }}</el-descriptions-item>
        <el-descriptions-item label="操作系统">{{ currentLog.os }}</el-descriptions-item>
        <el-descriptions-item label="浏览器">{{ currentLog.browser }}</el-descriptions-item>
        <el-descriptions-item label="耗时">{{ currentLog.costTime }}ms</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusTagType(currentLog.status)" size="small">
            {{ getStatusText(currentLog.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="操作时间" :span="2">
          {{ currentLog.createTime }}
        </el-descriptions-item>
        <el-descriptions-item label="请求参数" :span="2">
          <pre class="json-content">{{ formatJson(currentLog.params || '{}') }}</pre>
        </el-descriptions-item>
        <el-descriptions-item v-if="currentLog.errorMsg" label="错误信息" :span="2">
          <pre class="error-content">{{ currentLog.errorMsg }}</pre>
        </el-descriptions-item>
      </el-descriptions>
    </BaseDialog>
  </div>
</template>

<style lang="scss" scoped>
.page-container {
  .toolbar {
    display: flex;
    gap: 12px;
    margin-bottom: 16px;
  }

  :deep(.json-content) {
    background: #f5f7fa;
    padding: 12px;
    border-radius: 4px;
    max-height: 200px;
    overflow: auto;
    margin: 0;
    font-family: 'Courier New', monospace;
    font-size: 12px;
  }

  :deep(.error-content) {
    background: #fef0f0;
    color: #f56c6c;
    padding: 12px;
    border-radius: 4px;
    max-height: 200px;
    overflow: auto;
    margin: 0;
    font-family: 'Courier New', monospace;
    font-size: 12px;
  }
}
</style>
