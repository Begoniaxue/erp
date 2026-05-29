<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { Upload, Plus } from '@element-plus/icons-vue'
import type { UploadFile, UploadProps } from 'element-plus'

interface Props {
  modelValue: string[]
  action?: string
  limit?: number
  maxSize?: number
  accept?: string
  multiple?: boolean
  listType?: 'text' | 'picture' | 'picture-card'
}

const props = withDefaults(defineProps<Props>(), {
  action: '/api/system/attachment/upload',
  limit: 5,
  maxSize: 10,
  accept: '',
  multiple: false,
  listType: 'text'
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string[]): void
  (e: 'success', response: any, file: UploadFile, fileList: UploadFile[]): void
  (e: 'error', error: Error, file: UploadFile, fileList: UploadFile[]): void
  (e: 'remove', file: UploadFile, fileList: UploadFile[]): void
}>()

const fileList = ref<UploadFile[]>([])

const uploadFiles = computed({
  get: () => fileList.value,
  set: (val) => {
    fileList.value = val
  }
})

const handleChange: UploadProps['onChange'] = (uploadFile, uploadFiles) => {
  fileList.value = uploadFiles
}

const beforeUpload: UploadProps['beforeUpload'] = (rawFile) => {
  const isLtMaxSize = rawFile.size / 1024 / 1024 < props.maxSize
  if (!isLtMaxSize) {
    ElMessage.error(`上传文件大小不能超过 ${props.maxSize}MB!`)
    return false
  }

  if (props.accept) {
    const acceptTypes = props.accept.split(',').map((t) => t.trim())
    const fileName = rawFile.name.toLowerCase()
    const isValid = acceptTypes.some((type) => {
      if (type.startsWith('.')) {
        return fileName.endsWith(type.toLowerCase())
      }
      return rawFile.type.startsWith(type) || type === '*/*'
    })
    if (!isValid) {
      ElMessage.error(`只允许上传 ${props.accept} 格式的文件!`)
      return false
    }
  }

  return true
}

const handleSuccess: UploadProps['onSuccess'] = (response, uploadFile, uploadFiles) => {
  fileList.value = uploadFiles
  const urls = uploadFiles
    .filter((f) => f.status === 'success')
    .map((f) => f.response?.data?.url || f.url || '')
    .filter(Boolean)
  emit('update:modelValue', urls)
  emit('success', response, uploadFile, uploadFiles)
}

const handleError: UploadProps['onError'] = (error, uploadFile, uploadFiles) => {
  fileList.value = uploadFiles
  emit('error', error, uploadFile, uploadFiles)
  ElMessage.error('上传失败')
}

const handleRemove: UploadProps['onRemove'] = (uploadFile, uploadFiles) => {
  fileList.value = uploadFiles
  const urls = uploadFiles
    .filter((f) => f.status === 'success')
    .map((f) => f.response?.data?.url || f.url || '')
    .filter(Boolean)
  emit('update:modelValue', urls)
  emit('remove', uploadFile, uploadFiles)
}

const handleExceed: UploadProps['onExceed'] = () => {
  ElMessage.warning(`最多只能上传 ${props.limit} 个文件`)
}
</script>

<template>
  <div class="base-upload">
    <el-upload
      v-model:file-list="uploadFiles"
      :action="action"
      :limit="limit"
      :accept="accept"
      :multiple="multiple"
      :list-type="listType"
      :before-upload="beforeUpload"
      :on-exceed="handleExceed"
      :on-change="handleChange"
      :on-success="handleSuccess"
      :on-error="handleError"
      :on-remove="handleRemove"
    >
      <el-button v-if="listType !== 'picture-card'" type="primary">
        <el-icon><Upload /></el-icon>
        点击上传
      </el-button>
      <el-icon v-else class="upload-icon"><Plus /></el-icon>
    </el-upload>
    <div v-if="maxSize" class="upload-tip">
      单个文件不超过 {{ maxSize }}MB，最多上传 {{ limit }} 个文件
    </div>
  </div>
</template>

<style lang="scss" scoped>
.base-upload {
  .upload-tip {
    font-size: 12px;
    color: #909399;
    margin-top: 8px;
  }

  .upload-icon {
    font-size: 28px;
    color: #8c939d;
  }
}
</style>
