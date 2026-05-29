<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useUserStore } from '@/store'

const userStore = useUserStore()

const stats = ref([
  { title: '用户总数', value: 128, icon: 'User', color: '#409eff', trend: '+12%' },
  { title: '部门总数', value: 24, icon: 'OfficeBuilding', color: '#67c23a', trend: '+5%' },
  { title: '员工总数', value: 256, icon: 'Avatar', color: '#e6a23c', trend: '+8%' },
  { title: '今日登录', value: 89, icon: 'Login', color: '#f56c6c', trend: '+15%' },
  { title: '在线用户', value: 12, icon: 'Connection', color: '#909399', trend: '稳定' }
])

const quickActions = ref([
  { title: '新增用户', icon: 'UserPlus', path: '/system/user' },
  { title: '新增角色', icon: 'UserFilled', path: '/system/role' },
  { title: '新增部门', icon: 'Plus', path: '/system/dept' },
  { title: '新增员工', icon: 'Avatar', path: '/system/employee' }
])

const recentLogs = ref([
  { id: 1, user: 'admin', action: '登录系统', time: '2024-01-15 10:30:00', status: 1 },
  { id: 2, user: '张三', action: '修改用户信息', time: '2024-01-15 09:45:00', status: 1 },
  { id: 3, user: '李四', action: '新增部门', time: '2024-01-15 09:30:00', status: 1 },
  { id: 4, user: '王五', action: '删除角色', time: '2024-01-15 09:15:00', status: 0 },
  { id: 5, user: 'admin', action: '导出用户数据', time: '2024-01-15 09:00:00', status: 1 }
])

const notices = ref([
  { id: 1, title: '系统将于本周末进行维护升级', type: 'warning', time: '2024-01-15' },
  { id: 2, title: '新版本功能发布通知', type: 'success', time: '2024-01-14' },
  { id: 3, title: '安全漏洞修复公告', type: 'danger', time: '2024-01-13' }
])

const currentTime = ref('')

const updateTime = () => {
  const now = new Date()
  const options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  }
  currentTime.value = now.toLocaleDateString('zh-CN', options)
}

const getStatusTagType = (status: number) => {
  return status === 1 ? 'success' : 'danger'
}

const getStatusText = (status: number) => {
  return status === 1 ? '成功' : '失败'
}

const getNoticeType = (type: string) => {
  const types: Record<string, string> = {
    warning: 'warning',
    success: 'success',
    danger: 'danger',
    info: 'info'
  }
  return types[type] || 'info'
}

onMounted(() => {
  updateTime()
  setInterval(updateTime, 1000)
})
</script>

<template>
  <div class="dashboard-container">
    <div class="welcome-card">
      <div class="welcome-info">
        <h2>欢迎回来，{{ userStore.username }}！</h2>
        <p>{{ currentTime }}</p>
      </div>
      <div class="welcome-actions">
        <el-button type="primary">
          <el-icon><DocumentAdd /></el-icon>
          快捷操作
        </el-button>
      </div>
    </div>

    <div class="stats-row">
      <div
        v-for="stat in stats"
        :key="stat.title"
        class="stat-card"
        :style="{ borderTopColor: stat.color }"
      >
        <div class="stat-icon" :style="{ backgroundColor: stat.color + '20', color: stat.color }">
          <el-icon :size="28"><component :is="stat.icon" /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-title">{{ stat.title }}</div>
          <div class="stat-value" :style="{ color: stat.color }">{{ stat.value }}</div>
          <div class="stat-trend">{{ stat.trend }}</div>
        </div>
      </div>
    </div>

    <div class="content-row">
      <div class="content-card">
        <div class="card-header">
          <h3>快捷操作</h3>
        </div>
        <div class="quick-actions">
          <div
            v-for="action in quickActions"
            :key="action.title"
            class="action-item"
            @click="$router.push(action.path)"
          >
            <div class="action-icon">
              <el-icon :size="24"><component :is="action.icon" /></el-icon>
            </div>
            <span>{{ action.title }}</span>
          </div>
        </div>
      </div>

      <div class="content-card">
        <div class="card-header">
          <h3>系统公告</h3>
          <el-tag type="primary" size="small">{{ notices.length }}条</el-tag>
        </div>
        <div class="notice-list">
          <div
            v-for="notice in notices"
            :key="notice.id"
            class="notice-item"
          >
            <el-tag :type="getNoticeType(notice.type)" size="small" effect="dark">
              {{ notice.type === 'warning' ? '警告' : notice.type === 'success' ? '通知' : '紧急' }}
            </el-tag>
            <span class="notice-title">{{ notice.title }}</span>
            <span class="notice-time">{{ notice.time }}</span>
          </div>
        </div>
      </div>
    </div>

    <div class="content-card">
      <div class="card-header">
        <h3>最近操作记录</h3>
        <el-button type="primary" link @click="$router.push('/monitor/operation-log')">
          查看全部
        </el-button>
      </div>
      <el-table :data="recentLogs" stripe>
        <el-table-column prop="id" label="ID" width="80" align="center" />
        <el-table-column prop="user" label="操作人" width="120" align="center" />
        <el-table-column prop="action" label="操作内容" />
        <el-table-column prop="time" label="操作时间" width="180" align="center" />
        <el-table-column label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)" size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.dashboard-container {
  padding: 0;
}

.welcome-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 8px;
  margin-bottom: 16px;
  color: #fff;

  .welcome-info {
    h2 {
      margin: 0 0 8px;
      font-size: 24px;
      font-weight: 600;
    }

    p {
      margin: 0;
      opacity: 0.9;
    }
  }
}

.stats-row {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 16px;
  margin-bottom: 16px;
}

.stat-card {
  background: #fff;
  border-radius: 8px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  border-top: 4px solid;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  transition: transform 0.3s, box-shadow 0.3s;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.12);
  }

  .stat-icon {
    width: 56px;
    height: 56px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .stat-content {
    .stat-title {
      font-size: 14px;
      color: #666;
      margin-bottom: 4px;
    }

    .stat-value {
      font-size: 28px;
      font-weight: 700;
      line-height: 1.2;
    }

    .stat-trend {
      font-size: 12px;
      color: #999;
      margin-top: 4px;
    }
  }
}

.content-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-bottom: 16px;
}

.content-card {
  background: #fff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
    padding-bottom: 12px;
    border-bottom: 1px solid #eee;

    h3 {
      margin: 0;
      font-size: 16px;
      font-weight: 600;
    }
  }
}

.quick-actions {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.action-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 16px;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.3s;

  &:hover {
    background: #f5f7fa;
  }

  .action-icon {
    width: 48px;
    height: 48px;
    border-radius: 12px;
    background: #ecf5ff;
    color: #409eff;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  span {
    font-size: 14px;
    color: #333;
  }
}

.notice-list {
  .notice-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 0;
    border-bottom: 1px solid #f0f0f0;

    &:last-child {
      border-bottom: none;
    }

    .notice-title {
      flex: 1;
      font-size: 14px;
      color: #333;
      cursor: pointer;

      &:hover {
        color: #409eff;
      }
    }

    .notice-time {
      font-size: 12px;
      color: #999;
    }
  }
}
</style>
