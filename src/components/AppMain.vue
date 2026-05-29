<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, RouterView, type RouteLocationNormalized } from 'vue-router'

const route = useRoute()
const key = ref('')

const refreshKey = computed(() => key.value)

watch(
  () => route.fullPath,
  () => {
    key.value = route.fullPath
  }
)

const getTransitionName = (route: RouteLocationNormalized) => {
  return route.meta.transition || 'fade-transform'
}
</script>

<template>
  <div class="app-main">
    <router-view v-slot="{ Component, route }">
      <transition :name="getTransitionName(route)" mode="out-in">
        <keep-alive :include="['Dashboard']">
          <component :is="Component" :key="refreshKey" />
        </keep-alive>
      </transition>
    </router-view>
  </div>
</template>

<style lang="scss" scoped>
.app-main {
  padding: 16px;
  min-height: calc(100vh - 120px);
  background: #f0f2f5;
}

.fade-transform-enter-active,
.fade-transform-leave-active {
  transition: all 0.3s;
}

.fade-transform-enter-from {
  opacity: 0;
  transform: translateX(-30px);
}

.fade-transform-leave-to {
  opacity: 0;
  transform: translateX(30px);
}
</style>
