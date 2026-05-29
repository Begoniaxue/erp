<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAppStore, useUserStore } from '@/store'
import type { MenuTreeItem } from '@shared/types'
import { MenuTypeEnum } from '@shared/enums'

const appStore = useAppStore()
const userStore = useUserStore()
const router = useRouter()
const route = useRoute()

const activeMenu = ref('')
const openedMenus = ref<string[]>([])

const sidebarWidth = computed(() => appStore.sidebarWidth)
const collapsed = computed(() => appStore.sidebarCollapsed)
const menus = computed(() => userStore.menus || [])

const handleMenuSelect = (index: string) => {
  activeMenu.value = index
  router.push(index)
}

const handleSubMenuChange = (index: string, indexPath: string[]) => {
  openedMenus.value = indexPath
}

const toggleSidebar = () => {
  appStore.toggleSidebar()
}

const isMenuVisible = (item: MenuTreeItem) => {
  return item.visible !== 0 && item.type !== MenuTypeEnum.BUTTON
}

const getIcon = (item: MenuTreeItem) => {
  return item.icon || 'Menu'
}
</script>

<template>
  <div class="sidebar-container" :class="{ collapsed }" :style="{ width: sidebarWidth }">
    <div class="logo-container" @click="router.push('/')">
      <img
        src="https://vitejs.dev/logo.svg"
        alt="logo"
        class="logo"
      />
      <h1 v-if="!collapsed" class="title">ERP管理系统</h1>
    </div>

    <el-scrollbar class="menu-scrollbar">
      <el-menu
        :default-active="route.path"
        :collapse="collapsed"
        :collapse-transition="false"
        :unique-opened="true"
        router
        @select="handleMenuSelect"
        @open="handleSubMenuChange"
        class="sidebar-menu"
      >
        <template v-for="item in menus" :key="item.id">
          <el-sub-menu
            v-if="item.children && item.children.length > 0 && isMenuVisible(item)"
            :index="String(item.id)"
          >
            <template #title>
              <el-icon><component :is="getIcon(item)" /></el-icon>
              <span>{{ item.name }}</span>
            </template>
            <el-menu-item
              v-for="child in item.children"
              :key="child.id"
              :index="child.path || ''"
              v-show="isMenuVisible(child)"
            >
              <el-icon><component :is="getIcon(child)" /></el-icon>
              <span>{{ child.name }}</span>
            </el-menu-item>
          </el-sub-menu>

          <el-menu-item
            v-else-if="isMenuVisible(item)"
            :index="item.path || ''"
          >
            <el-icon><component :is="getIcon(item)" /></el-icon>
            <span>{{ item.name }}</span>
          </el-menu-item>
        </template>
      </el-menu>
    </el-scrollbar>

    <div class="collapse-btn" @click="toggleSidebar">
      <el-icon>
        <component :is="collapsed ? 'Expand' : 'Fold'" />
      </el-icon>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.sidebar-container {
  position: fixed;
  left: 0;
  top: 0;
  bottom: 0;
  background: #001529;
  transition: width 0.3s;
  z-index: 1001;
  overflow: hidden;

  &.collapsed {
    .logo-container {
      justify-content: center;
    }
  }
}

.logo-container {
  height: 60px;
  display: flex;
  align-items: center;
  padding: 0 16px;
  cursor: pointer;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);

  .logo {
    width: 32px;
    height: 32px;
  }

  .title {
    margin-left: 12px;
    font-size: 18px;
    font-weight: 600;
    color: #fff;
    white-space: nowrap;
    overflow: hidden;
  }
}

.menu-scrollbar {
  height: calc(100vh - 120px);
}

.sidebar-menu {
  border-right: none;
  background: transparent;

  :deep(.el-sub-menu__title),
  :deep(.el-menu-item) {
    color: rgba(255, 255, 255, 0.75);
    height: 50px;
    line-height: 50px;

    &:hover {
      color: #fff;
      background: rgba(255, 255, 255, 0.1);
    }
  }

  :deep(.el-menu-item.is-active) {
    color: #fff;
    background: #409eff;
  }

  :deep(.el-sub-menu .el-menu-item) {
    background: #000c17 !important;
    min-width: 220px;

    &:hover {
      background: rgba(255, 255, 255, 0.1) !important;
    }

    &.is-active {
      background: #409eff !important;
    }
  }

  :deep(.el-sub-menu__icon-arrow) {
    color: rgba(255, 255, 255, 0.75);
  }

  :deep(.el-icon) {
    margin-right: 8px;
  }
}

.collapse-btn {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgba(255, 255, 255, 0.75);
  cursor: pointer;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  transition: color 0.3s;

  &:hover {
    color: #fff;
  }
}
</style>
