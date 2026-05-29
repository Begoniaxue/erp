<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { Search, ArrowDown } from '@element-plus/icons-vue'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'

interface Props {
  modelValue: string
  placeholder?: string
  clearable?: boolean
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  placeholder: '请选择图标',
  clearable: true,
  disabled: false
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'change', value: string): void
}>()

const visible = ref(false)
const searchText = ref('')
const selectedIcon = ref(props.modelValue)

const iconList = computed(() => {
  const icons = Object.keys(ElementPlusIconsVue).filter((key) => typeof key === 'string')
  if (!searchText.value) return icons
  return icons.filter((icon) =>
    icon.toLowerCase().includes(searchText.value.toLowerCase())
  )
})

const iconComponent = computed(() => {
  if (!selectedIcon.value) return null
  return (ElementPlusIconsVue as any)[selectedIcon.value]
})

watch(
  () => props.modelValue,
  (val) => {
    selectedIcon.value = val
  }
)

const handleSelect = (icon: string) => {
  selectedIcon.value = icon
  emit('update:modelValue', icon)
  emit('change', icon)
  visible.value = false
}

const handleClear = () => {
  selectedIcon.value = ''
  emit('update:modelValue', '')
  emit('change', '')
}
</script>

<template>
  <div class="icon-select">
    <el-popover
      v-model:visible="visible"
      placement="bottom-start"
      trigger="click"
      :width="300"
      popper-class="icon-select-popover"
    >
      <div class="icon-select-panel">
        <el-input
          v-model="searchText"
          placeholder="搜索图标"
          clearable
          size="small"
          class="icon-search"
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
        <div class="icon-list">
          <div
            v-for="icon in iconList"
            :key="icon"
            class="icon-item"
            :class="{ active: selectedIcon === icon }"
            :title="icon"
            @click="handleSelect(icon)"
          >
            <component :is="(ElementPlusIconsVue as any)[icon]" />
          </div>
          <div v-if="iconList.length === 0" class="empty">
            暂无匹配图标
          </div>
        </div>
      </div>

      <template #reference>
        <el-input
          :model-value="selectedIcon"
          :placeholder="placeholder"
          :clearable="clearable"
          :disabled="disabled"
          readonly
          @clear="handleClear"
        >
          <template #prefix>
            <el-icon v-if="iconComponent">
              <component :is="iconComponent" />
            </el-icon>
          </template>
          <template #suffix>
            <el-icon class="arrow-icon" :class="{ active: visible }">
              <ArrowDown />
            </el-icon>
          </template>
        </el-input>
      </template>
    </el-popover>
  </div>
</template>

<style lang="scss" scoped>
.icon-select {
  width: 100%;

  .arrow-icon {
    transition: transform 0.3s;

    &.active {
      transform: rotate(180deg);
    }
  }

  :deep(.el-input__wrapper) {
    cursor: pointer;
  }
}

.icon-select-panel {
  .icon-search {
    margin-bottom: 12px;
  }

  .icon-list {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    max-height: 300px;
    overflow-y: auto;
    padding: 8px 0;

    .icon-item {
      width: 40px;
      height: 40px;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 1px solid #e4e7ed;
      border-radius: 4px;
      cursor: pointer;
      transition: all 0.2s;
      font-size: 18px;
      color: #606266;

      &:hover {
        border-color: #409eff;
        color: #409eff;
        background: #ecf5ff;
      }

      &.active {
        border-color: #409eff;
        color: #409eff;
        background: #ecf5ff;
      }
    }

    .empty {
      width: 100%;
      text-align: center;
      color: #909399;
      padding: 20px 0;
    }
  }
}
</style>
