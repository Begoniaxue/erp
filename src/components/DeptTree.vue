<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { Folder, Document } from '@element-plus/icons-vue'
import { list as getDeptList } from '@/api/system/dept'
import type { DeptTreeItem } from '@shared/types'

interface Props {
  modelValue?: number | number[] | null
  placeholder?: string
  clearable?: boolean
  disabled?: boolean
  multiple?: boolean
  checkStrictly?: boolean
  filterable?: boolean
  defaultExpandAll?: boolean
  props?: {
    label: string
    children: string
    value: string
  }
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: null,
  placeholder: '请选择部门',
  clearable: true,
  disabled: false,
  multiple: false,
  checkStrictly: false,
  filterable: true,
  defaultExpandAll: true,
  props: () => ({
    label: 'name',
    children: 'children',
    value: 'id'
  })
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: number | number[] | null): void
  (e: 'change', value: number | number[] | null, node: any): void
}>()

const treeData = ref<DeptTreeItem[]>([])
const loading = ref(false)
const selectedValue = ref(props.modelValue)
const expandedKeys = ref<number[]>([])

const treeProps = computed(() => ({
  label: props.props.label || 'name',
  children: props.props.children || 'children',
  value: props.props.value || 'id'
}))

const fetchDeptTree = async () => {
  loading.value = true
  try {
    const data = await getDeptList()
    treeData.value = data
    if (props.defaultExpandAll) {
      expandedKeys.value = getAllNodeIds(data)
    }
  } finally {
    loading.value = false
  }
}

const getAllNodeIds = (nodes: DeptTreeItem[]): number[] => {
  const ids: number[] = []
  nodes.forEach((node) => {
    ids.push(node.id)
    if (node.children && node.children.length > 0) {
      ids.push(...getAllNodeIds(node.children))
    }
  })
  return ids
}

const handleNodeClick = (data: any, node: any) => {
  if (!props.multiple) {
    selectedValue.value = data.id
    emit('update:modelValue', data.id)
    emit('change', data.id, node)
  }
}

const handleCheckChange = (value: any) => {
  selectedValue.value = value
  emit('update:modelValue', value)
  emit('change', value, null)
}

const handleClear = () => {
  selectedValue.value = props.multiple ? [] : null
  emit('update:modelValue', selectedValue.value)
  emit('change', selectedValue.value, null)
}

const filterNode = (value: string, data: any) => {
  if (!value) return true
  return data.name.includes(value)
}

watch(
  () => props.modelValue,
  (val) => {
    selectedValue.value = val
  }
)

onMounted(() => {
  fetchDeptTree()
})

defineExpose({
  refresh: fetchDeptTree
})
</script>

<template>
  <div class="dept-tree">
    <el-tree-select
      v-model="selectedValue"
      :data="treeData"
      :props="treeProps"
      :placeholder="placeholder"
      :clearable="clearable"
      :disabled="disabled"
      :multiple="multiple"
      :check-strictly="checkStrictly"
      :filterable="filterable"
      :expanded-keys="expandedKeys"
      :loading="loading"
      :filter-node-method="filterNode"
      @node-click="handleNodeClick"
      @check-change="handleCheckChange"
      @clear="handleClear"
    >
      <template #default="{ data }">
        <span>
          <el-icon v-if="data.children && data.children.length > 0"><Folder /></el-icon>
          <el-icon v-else><Document /></el-icon>
          {{ data.name }}
        </span>
      </template>
    </el-tree-select>
  </div>
</template>

<style lang="scss" scoped>
.dept-tree {
  width: 100%;
}
</style>
