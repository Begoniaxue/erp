<template>
  <el-container class="layout-container">
    <Sidebar />
    <el-container class="main-container" :style="{ marginLeft: appStore.sidebarWidth }">
      <Navbar />
      <TagsView />
      <el-main class="main-content">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { useAppStore } from '@/stores/app'
import Sidebar from './Sidebar.vue'
import Navbar from './Navbar.vue'
import TagsView from './TagsView.vue'

const appStore = useAppStore()
</script>

<style scoped>
.layout-container {
  height: 100vh;
  overflow: hidden;
}

.main-container {
  transition: margin-left 0.3s ease;
  flex-direction: column;
  overflow: hidden;
}

.main-content {
  background: #f0f2f5;
  padding: 16px;
  overflow-y: auto;
  flex: 1;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
