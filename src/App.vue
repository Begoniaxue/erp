<script setup lang="ts">
import { RouterView } from 'vue-router'
import { useAppStore } from '@/store'
import { onMounted, onUnmounted } from 'vue'

const appStore = useAppStore()

const handleResize = () => {
  appStore.detectDevice()
}

onMounted(() => {
  appStore.updateDocumentTheme()
  appStore.detectDevice()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
})
</script>

<template>
  <el-config-provider namespace="erp">
    <div id="app" class="app-container">
      <RouterView v-slot="{ Component, route }">
        <transition name="fade-transform" mode="out-in">
          <keep-alive :include="keepAliveComponents" :max="10">
            <component :is="Component" :key="route.fullPath" />
          </keep-alive>
        </transition>
      </RouterView>
    </div>
  </el-config-provider>
</template>

<script lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'

export default {
  name: 'App',
  setup() {
    const route = useRoute()
    const keepAliveComponents = computed(() => {
      const names: string[] = []
      route.matched.forEach((record) => {
        if (record.meta?.keepAlive && record.name) {
          names.push(record.name as string)
        }
      })
      return names
    })
    return {
      keepAliveComponents
    }
  }
}
</script>

<style lang="scss" scoped>
.app-container {
  width: 100%;
  height: 100%;
}

.fade-transform-enter-active,
.fade-transform-leave-active {
  transition: all 0.3s ease;
}

.fade-transform-enter-from {
  opacity: 0;
  transform: translateX(30px);
}

.fade-transform-leave-to {
  opacity: 0;
  transform: translateX(-30px);
}
</style>
