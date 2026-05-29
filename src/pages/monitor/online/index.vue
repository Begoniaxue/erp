<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getOnlineUsers, forceLogout } from '@/api/auth'
import type { OnlineUserItem } from '@shared/types'

const loading = ref(false)
const tableData = ref<OnlineUserItem[]>([])

const columns = [
  { prop: 'tokenId', label: '会话ID', width: '200', align: 'center' as const, showOverflowTooltip: true },
  { prop: 'username', label: '用户名', width: '120', align: 'center' as const },
  { prop: 'nickname', label: '昵称', width: '120', align: 'center' as const },
  { prop: 'ip', label: 'IP地址', width: '130', align: 'center' as const },
  { prop: 'location', label: '登录地点', width: '120', align: 'center' as const },
  { prop: 'os', label: '操作系统', width: '150', align: 'center' as const },
  { prop: 'browser', label: '浏览器', width: '150', align: 'center' as const },
  { prop: 'loginTime', label: '登录时间', width: '180', align: 'center' as const },
  { prop: 'expireTime', label: '过期时间', width: '180', align: 'center' as const },
  {
    prop: 'action',
    label: '操作',
    width: '120',
    align: 'center' as const,
    fixed: 'right' as const,
    slot: 'action'
  }
]

const fetchData = async () => {
  loading.value = true
  try {
    tableData.value = await getOnlineUsers()
  } finally {
    loading.value = false
  }
}

const handleForceLogout = async (row: OnlineUserItem) => {
  try {
    await ElMessageBox.confirm(
      `确定要强制下线用户"${row.username}"吗？`,
      '提示',
      {
        type: 'warning'
      }
    )
    await forceLogout(row.tokenId)
    ElMessage.success('强制下线成功')
    fetchData()
  } catch {
    // user cancelled
  }
}

const handleRefresh = () => {
  fetchData()
}

onMounted(() => {
  fetchData()
})
</script>

<template>
  <div class="page-container">
    <div class="toolbar">
      <el-button type="primary" @click="handleRefresh">
        <el-icon><Refresh /></el-icon>
        刷新
      </el-button>
      <el-alert
        title="当前在线用户："
        type="info"
        :closable="false"
        show-icon
        style="flex: 1"
      >
        <template #title>
          当前在线用户：<span style="color: #67c23a; font-weight: bold">{{ tableData.length }}</span> 人
        </template>
      </el-alert>
    </div>

    <BaseTable
      :columns="columns"
      :data="tableData"
      :loading="loading"
      :show-index="true"
    >
      <template #action="{ row }">
        <el-button type="danger" link size="small" @click="handleForceLogout(row)">
          强制下线
        </el-button>
      </template>
    </BaseTable>

    <el-empty v-if="!loading && tableData.length === 0" description="暂无在线用户" />
  </div>
</template>

<style lang="scss" scoped>
.page-container {
  .toolbar {
    display: flex;
    gap: 12px;
    align-items: center;
    margin-bottom: 16px;
  }
}
</style>
