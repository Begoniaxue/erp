<script setup lang="ts">
import { computed, useSlots } from 'vue'

interface Column {
  prop: string
  label: string
  width?: string | number
  minWidth?: string | number
  align?: 'left' | 'center' | 'right'
  fixed?: 'left' | 'right'
  sortable?: boolean | 'custom'
  formatter?: (row: any, column: any, value: any) => string
  slot?: string
  showOverflowTooltip?: boolean
}

interface Props {
  columns: Column[]
  data: any[]
  loading?: boolean
  pagination?: boolean
  total?: number
  pageNum?: number
  pageSize?: number
  pageSizes?: number[]
  border?: boolean
  stripe?: boolean
  height?: string | number
  showSelection?: boolean
  showIndex?: boolean
  sortable?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
  pagination: false,
  total: 0,
  pageNum: 1,
  pageSize: 10,
  pageSizes: () => [10, 20, 50, 100],
  border: false,
  stripe: false,
  showSelection: false,
  showIndex: false,
  sortable: false
})

const emit = defineEmits<{
  (e: 'selection-change', selection: any[]): void
  (e: 'sort-change', data: { prop: string; order: string | null }): void
  (e: 'page-change', page: number): void
  (e: 'size-change', size: number): void
  (e: 'row-click', row: any): void
  (e: 'update:pageNum', page: number): void
  (e: 'update:pageSize', size: number): void
}>()

const slots = useSlots()

const currentPage = computed({
  get: () => props.pageNum,
  set: (val) => emit('update:pageNum', val)
})

const currentPageSize = computed({
  get: () => props.pageSize,
  set: (val) => emit('update:pageSize', val)
})

const handleSelectionChange = (selection: any[]) => {
  emit('selection-change', selection)
}

const handleSortChange = (data: { prop: string; order: string | null }) => {
  emit('sort-change', data)
}

const handlePageChange = (page: number) => {
  currentPage.value = page
  emit('page-change', page)
}

const handleSizeChange = (size: number) => {
  currentPageSize.value = size
  currentPage.value = 1
  emit('size-change', size)
}

const handleRowClick = (row: any) => {
  emit('row-click', row)
}

const getColumnSlot = (column: Column) => {
  return slots[column.slot || column.prop]
}
</script>

<template>
  <div class="base-table">
    <el-table
      :data="data"
      :loading="loading"
      :border="border"
      :stripe="stripe"
      :height="height"
      @selection-change="handleSelectionChange"
      @sort-change="handleSortChange"
      @row-click="handleRowClick"
    >
      <el-table-column v-if="showSelection" type="selection" width="50" align="center" />

      <el-table-column
        v-if="showIndex"
        type="index"
        label="序号"
        width="60"
        align="center"
        :index="(index: number) => (currentPage - 1) * currentPageSize + index + 1"
      />

      <el-table-column
        v-for="column in columns"
        :key="column.prop"
        :prop="column.prop"
        :label="column.label"
        :width="column.width"
        :min-width="column.minWidth"
        :align="column.align || 'center'"
        :fixed="column.fixed"
        :sortable="column.sortable ?? sortable"
        :formatter="column.formatter"
        :show-overflow-tooltip="column.showOverflowTooltip ?? true"
      >
        <template #default="scope">
          <slot v-if="getColumnSlot(column)" :name="column.slot || column.prop" :row="scope.row" :index="scope.$index" />
          <span v-else>{{ scope.row[column.prop] }}</span>
        </template>
      </el-table-column>

      <slot />
    </el-table>

    <div v-if="pagination && total > 0" class="pagination-container">
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="currentPageSize"
        :page-sizes="pageSizes"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
        background
        @current-change="handlePageChange"
        @size-change="handleSizeChange"
      />
    </div>
  </div>
</template>

<style lang="scss" scoped>
.base-table {
  .pagination-container {
    display: flex;
    justify-content: flex-end;
    margin-top: 16px;
  }
}
</style>
