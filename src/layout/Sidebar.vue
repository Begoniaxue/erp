<template>
  <el-aside :width="appStore.sidebarWidth" class="sidebar">
    <div class="logo-area">
      <el-icon :size="28" color="#3B82F6"><HomeFilled /></el-icon>
      <span v-show="!appStore.sidebarCollapsed" class="logo-text">ERP 管理系统</span>
    </div>
    <el-scrollbar>
      <el-menu
        :default-active="activeMenu"
        :collapse="appStore.sidebarCollapsed"
        :collapse-transition="true"
        router
        background-color="#1B2A4A"
        text-color="#B0BEC5"
        active-text-color="#3B82F6"
        class="sidebar-menu"
      >
        <template v-for="route in menuRoutes" :key="route.path">
          <template v-if="route.children && route.children.length > 0">
            <el-sub-menu :index="route.path">
              <template #title>
                <el-icon><component :is="route.meta?.icon || 'Folder'" /></el-icon>
                <span>{{ route.meta?.title }}</span>
              </template>
              <el-menu-item
                v-for="child in route.children"
                :key="child.path"
                :index="getFullPath(route.path, child.path)"
              >
                <el-icon><component :is="child.meta?.icon || 'Document'" /></el-icon>
                <span>{{ child.meta?.title }}</span>
              </el-menu-item>
            </el-sub-menu>
          </template>
          <template v-else>
            <el-menu-item :index="route.path">
              <el-icon><component :is="route.meta?.icon || 'Document'" /></el-icon>
              <span>{{ route.meta?.title }}</span>
            </el-menu-item>
          </template>
        </template>
      </el-menu>
    </el-scrollbar>
  </el-aside>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useAppStore } from '@/stores/app'
import { usePermissionStore } from '@/stores/permission'

const route = useRoute()
const appStore = useAppStore()
const permissionStore = usePermissionStore()

const activeMenu = computed(() => route.path)

const menuRoutes = computed(() => {
  return permissionStore.addedRoutes.filter(r => !r.meta?.hidden)
})

function getFullPath(parentPath: string, childPath: string): string {
  if (childPath.startsWith('/')) return childPath
  return `${parentPath}/${childPath}`.replace(/\/+/g, '/')
}
</script>

<style scoped>
.sidebar {
  background-color: #1B2A4A;
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  z-index: 1001;
  transition: width 0.3s ease;
  overflow: hidden;
}

.logo-area {
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  padding: 0 16px;
  white-space: nowrap;
  overflow: hidden;
}

.logo-text {
  color: #fff;
  font-size: 16px;
  font-weight: 600;
  letter-spacing: 1px;
}

.sidebar-menu {
  border-right: none;
}

.sidebar-menu:not(.el-menu--collapse) {
  width: 210px;
}

:deep(.el-menu-item.is-active) {
  background-color: rgba(59, 130, 246, 0.15) !important;
  border-right: 3px solid #3B82F6;
}

:deep(.el-sub-menu__title:hover),
:deep(.el-menu-item:hover) {
  background-color: rgba(255, 255, 255, 0.05) !important;
}
</style>
