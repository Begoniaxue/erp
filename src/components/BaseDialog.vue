<script setup lang="ts">
import { computed, watch } from 'vue'

interface Props {
  modelValue: boolean
  title?: string
  width?: string
  height?: string
  fullscreen?: boolean
  draggable?: boolean
  closeOnClickModal?: boolean
  showConfirm?: boolean
  showCancel?: boolean
  confirmText?: string
  cancelText?: string
  confirmLoading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  title: '',
  width: '600px',
  height: '',
  fullscreen: false,
  draggable: false,
  closeOnClickModal: true,
  showConfirm: true,
  showCancel: true,
  confirmText: '确定',
  cancelText: '取消',
  confirmLoading: false
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
  (e: 'confirm'): void
  (e: 'cancel'): void
  (e: 'open'): void
  (e: 'close'): void
}>()

const visible = computed({
  get: () => props.modelValue,
  set: (val: boolean) => emit('update:modelValue', val)
})

const handleConfirm = () => {
  emit('confirm')
}

const handleCancel = () => {
  emit('cancel')
  visible.value = false
}

const handleOpen = () => {
  emit('open')
}

const handleClose = () => {
  emit('close')
}

watch(visible, (val) => {
  if (val) {
    handleOpen()
  } else {
    handleClose()
  }
})
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="title"
    :width="width"
    :fullscreen="fullscreen"
    :draggable="draggable"
    :close-on-click-modal="closeOnClickModal"
    :before-close="handleCancel"
    destroy-on-close
  >
    <div v-if="height" :style="{ height, overflow: 'auto' }">
      <slot />
    </div>
    <slot v-else />

    <template #footer>
      <slot name="footer">
        <el-button v-if="showCancel" @click="handleCancel">
          {{ cancelText }}
        </el-button>
        <el-button
          v-if="showConfirm"
          type="primary"
          :loading="confirmLoading"
          @click="handleConfirm"
        >
          {{ confirmText }}
        </el-button>
      </slot>
    </template>
  </el-dialog>
</template>
