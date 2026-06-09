<template>
  <div class="dashboard-container">
    <el-row :gutter="16" class="stat-row">
      <el-col :xs="12" :sm="12" :md="6">
        <el-card shadow="hover" class="stat-card stat-card--blue">
          <div class="stat-card__body">
            <div class="stat-card__info">
              <p class="stat-card__label">员工总数</p>
              <p class="stat-card__value">{{ stats.employeeCount }}</p>
            </div>
            <el-icon :size="48" class="stat-card__icon"><Avatar /></el-icon>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="12" :sm="12" :md="6">
        <el-card shadow="hover" class="stat-card stat-card--green">
          <div class="stat-card__body">
            <div class="stat-card__info">
              <p class="stat-card__label">部门数量</p>
              <p class="stat-card__value">{{ stats.deptCount }}</p>
            </div>
            <el-icon :size="48" class="stat-card__icon"><OfficeBuilding /></el-icon>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="12" :sm="12" :md="6">
        <el-card shadow="hover" class="stat-card stat-card--orange">
          <div class="stat-card__body">
            <div class="stat-card__info">
              <p class="stat-card__label">今日操作</p>
              <p class="stat-card__value">{{ stats.todayOperations }}</p>
            </div>
            <el-icon :size="48" class="stat-card__icon"><Document /></el-icon>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="12" :sm="12" :md="6">
        <el-card shadow="hover" class="stat-card stat-card--purple">
          <div class="stat-card__body">
            <div class="stat-card__info">
              <p class="stat-card__label">今日登录</p>
              <p class="stat-card__value">{{ stats.todayLogins }}</p>
            </div>
            <el-icon :size="48" class="stat-card__icon"><Key /></el-icon>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="hover" class="quick-entry">
      <template #header>
        <span class="card-title">快捷入口</span>
      </template>
      <el-row :gutter="16">
        <el-col :xs="8" :sm="6" :md="4" v-for="item in quickEntries" :key="item.path">
          <div class="quick-entry__item" @click="router.push(item.path)">
            <el-icon :size="32" :color="item.color"><component :is="item.icon" /></el-icon>
            <span class="quick-entry__label">{{ item.label }}</span>
          </div>
        </el-col>
      </el-row>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getDashboardStats } from '@/api/log'

const router = useRouter()

const stats = reactive({
  employeeCount: 0,
  deptCount: 0,
  todayOperations: 0,
  todayLogins: 0,
})

const quickEntries = [
  { label: '数据大屏', path: '/dashboard/bigscreen', icon: 'DataLine', color: '#EC4899' },
  { label: '员工管理', path: '/system/employee', icon: 'Avatar', color: '#3B82F6' },
  { label: '部门管理', path: '/system/dept', icon: 'OfficeBuilding', color: '#10B981' },
  { label: '角色管理', path: '/system/role', icon: 'UserFilled', color: '#F59E0B' },
  { label: '菜单管理', path: '/system/menu', icon: 'Menu', color: '#8B5CF6' },
  { label: '操作日志', path: '/log/operation', icon: 'List', color: '#EF4444' },
  { label: '登录日志', path: '/log/login', icon: 'Key', color: '#06B6D4' },
]

async function loadStats() {
  try {
    const res: any = await getDashboardStats()
    Object.assign(stats, res.data)
  } catch {
    ElMessage.error('获取统计数据失败')
  }
}

onMounted(() => {
  loadStats()
})
</script>

<style scoped>
.dashboard-container {
  padding: 20px;
}

.stat-row {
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
  font-size: 28px;
  font-weight: 700;
}

.stat-card--blue .stat-card__value {
  color: #3B82F6;
}

.stat-card--green .stat-card__value {
  color: #10B981;
}

.stat-card--orange .stat-card__value {
  color: #F59E0B;
}

.stat-card--purple .stat-card__value {
  color: #8B5CF6;
}

.stat-card__icon {
  opacity: 0.6;
}

.stat-card--blue .stat-card__icon {
  color: #3B82F6;
}

.stat-card--green .stat-card__icon {
  color: #10B981;
}

.stat-card--orange .stat-card__icon {
  color: #F59E0B;
}

.stat-card--purple .stat-card__icon {
  color: #8B5CF6;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
}

.quick-entry__item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 20px 12px;
  cursor: pointer;
  border-radius: 8px;
  transition: background-color 0.2s;
}

.quick-entry__item:hover {
  background-color: #f5f7fa;
}

.quick-entry__label {
  font-size: 13px;
  color: #606266;
}
</style>
