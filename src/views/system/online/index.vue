<template>
  <div class="page-container">
    <el-table v-loading="loading" :data="tableData" border stripe>
      <el-table-column prop="username" label="用户名" width="140" />
      <el-table-column prop="role_name" label="角色" min-width="140" />
      <el-table-column prop="login_time" label="登录时间" min-width="180" />
      <el-table-column label="操作" width="120" align="center">
        <template #default="{ row }">
          <el-button link type="danger" v-permission="'system:online:force'" @click="handleForceOffline(row)">强制下线</el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getOnlineUsers, forceOffline } from '@/api/onlineUser'

const loading = ref(false)
const tableData = ref<any[]>([])

async function fetchList() {
  loading.value = true
  try {
    const res: any = await getOnlineUsers()
    tableData.value = res.data || []
  } catch {
    ElMessage.error('获取在线用户列表失败')
  } finally {
    loading.value = false
  }
}

async function handleForceOffline(row: any) {
  try {
    await ElMessageBox.confirm(`确定强制用户「${row.username}」下线吗？`, '提示', { type: 'warning' })
    await forceOffline(row.token)
    ElMessage.success('已强制下线')
    fetchList()
  } catch {
  }
}

onMounted(() => {
  fetchList()
})
</script>

<style scoped>
.page-container {
  padding: 20px;
}
</style>
