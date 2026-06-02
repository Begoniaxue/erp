<template>
  <div class="tags-view">
    <el-scrollbar>
      <div class="tags-container">
        <span
          v-for="tag in appStore.tagViews"
          :key="tag.path"
          class="tag-item"
          :class="{ active: isActive(tag) }"
          @click="goToTag(tag)"
        >
          <span class="tag-title">{{ tag.title }}</span>
          <el-icon
            v-if="!tag.affix"
            class="tag-close"
            @click.stop="closeTag(tag)"
            :size="12"
          >
            <Close />
          </el-icon>
        </span>
      </div>
    </el-scrollbar>
  </div>
</template>

<script setup lang="ts">
import { watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAppStore, type TagView } from '@/stores/app'

const route = useRoute()
const router = useRouter()
const appStore = useAppStore()

function isActive(tag: TagView): boolean {
  return tag.path === route.path
}

function goToTag(tag: TagView) {
  router.push(tag.fullPath || tag.path)
}

function closeTag(tag: TagView) {
  const removed = appStore.removeTagView(tag.path)
  if (removed && isActive(tag)) {
    const tags = appStore.tagViews
    if (tags.length > 0) {
      router.push(tags[tags.length - 1].fullPath || tags[tags.length - 1].path)
    } else {
      router.push('/dashboard')
    }
  }
}

watch(
  () => route.path,
  () => {
    if (route.meta?.title && !['Login', 'NotFound', 'Forbidden'].includes(route.name as string)) {
      appStore.addTagView(route)
    }
  },
  { immediate: true }
)
</script>

<style scoped>
.tags-view {
  height: 34px;
  background: #fff;
  border-bottom: 1px solid #e8e8e8;
  padding: 0 8px;
  display: flex;
  align-items: center;
}

.tags-container {
  display: flex;
  align-items: center;
  gap: 4px;
  white-space: nowrap;
}

.tag-item {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 10px;
  font-size: 12px;
  border: 1px solid #d9d9d9;
  border-radius: 3px;
  cursor: pointer;
  color: #606266;
  background: #fff;
  transition: all 0.2s;
}

.tag-item:hover {
  color: #3B82F6;
  border-color: #3B82F6;
}

.tag-item.active {
  color: #3B82F6;
  background: rgba(59, 130, 246, 0.08);
  border-color: #3B82F6;
}

.tag-close {
  border-radius: 50%;
  transition: all 0.2s;
}

.tag-close:hover {
  background: rgba(59, 130, 246, 0.2);
  color: #3B82F6;
}
</style>
