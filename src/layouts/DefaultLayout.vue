<script setup lang="ts">
import { computed, onMounted, onUnmounted } from 'vue'
import { useAppStore } from '@/store'
import Sidebar from '@/components/Sidebar.vue'
import Navbar from '@/components/Navbar.vue'
import AppMain from '@/components/AppMain.vue'

const appStore = useAppStore()

const sidebarWidth = computed(() => appStore.sidebarWidth)
const showFooter = computed(() => appStore.showFooter)

const handleResize = () => {
  appStore.detectDevice()
}

onMounted(() => {
  appStore.detectDevice()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
})
</script>

<template>
  <div class="default-layout">
    <Sidebar />

    <div class="main-container" :style="{ marginLeft: sidebarWidth }">
      <Navbar />
      <AppMain />
      <footer v-if="showFooter" class="app-footer">
        <span>Copyright © 2024 ERP管理系统</span>
      </footer>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.default-layout {
  min-height: 100vh;
  width: 100%;
}

.main-container {
  min-height: 100vh;
  transition: margin-left 0.3s;
}

.app-footer {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #666;
  font-size: 14px;
  border-top: 1px solid #e8e8e8;
  background: #fff;
}
</style>
