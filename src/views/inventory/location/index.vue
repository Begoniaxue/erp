<template>
  <div class="location-container">
    <div class="toolbar">
      <el-input
        v-model="searchKey"
        placeholder="搜索库位名称"
        clearable
        style="width: 240px"
        :prefix-icon="Search"
        @clear="loadLocations"
        @keyup.enter="loadLocations"
      />
      <el-select v-model="searchWarehouseId" placeholder="选择仓库" clearable style="width: 200px; margin-left: 10px">
        <el-option
          v-for="wh in warehouses"
          :key="wh.id"
          :label="wh.warehouse_name"
          :value="wh.id"
        />
      </el-select>
      <el-button type="primary" :icon="Plus" @click="openDialog()">新增库位</el-button>
    </div>

    <el-table :data="filteredLocations" border stripe row-key="id" v-loading="loading">
      <el-table-column prop="location_code" label="库位编码" width="140" />
      <el-table-column prop="location_name" label="库位名称" min-width="150" />
      <el-table-column prop="warehouse_name" label="所属仓库" width="140" />
      <el-table-column prop="area" label="区域" width="100" />
      <el-table-column prop="row_no" label="排号" width="80" align="center" />
      <el-table-column prop="column_no" label="列号" width="80" align="center" />
      <el-table-column prop="layer_no" label="层号" width="80" align="center" />
      <el-table-column prop="sort" label="排序" width="80" align="center" />
      <el-table-column prop="status" label="状态" width="100" align="center">
        <template #default="{ row }">
          <el-tag :type="row.status === 1 ? 'success' : 'danger'">
            {{ row.status === 1 ? '启用' : '停用' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="240" align="center" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" :icon="Edit" @click="openDialog(row)">编辑</el-button>
          <el-button link :type="row.status === 1 ? 'warning' : 'success'" @click="handleToggleStatus(row)">
            {{ row.status === 1 ? '停用' : '启用' }}
          </el-button>
          <el-button link type="danger" :icon="Delete" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑库位' : '新增库位'"
      width="600px"
      :close-on-click-modal="false"
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="库位编码" prop="location_code">
          <el-input v-model="form.location_code" placeholder="请输入库位编码" />
        </el-form-item>
        <el-form-item label="库位名称" prop="location_name">
          <el-input v-model="form.location_name" placeholder="请输入库位名称" />
        </el-form-item>
        <el-form-item label="所属仓库" prop="warehouse_id">
          <el-select v-model="form.warehouse_id" placeholder="请选择仓库" style="width: 100%">
            <el-option
              v-for="wh in warehouses"
              :key="wh.id"
              :label="wh.warehouse_name"
              :value="wh.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="区域" prop="area">
          <el-input v-model="form.area" placeholder="请输入区域" />
        </el-form-item>
        <el-form-item label="排号" prop="row_no">
          <el-input-number v-model="form.row_no" :min="0" style="width: 100%" />
        </el-form-item>
        <el-form-item label="列号" prop="column_no">
          <el-input-number v-model="form.column_no" :min="0" style="width: 100%" />
        </el-form-item>
        <el-form-item label="层号" prop="layer_no">
          <el-input-number v-model="form.layer_no" :min="0" style="width: 100%" />
        </el-form-item>
        <el-form-item label="排序" prop="sort">
          <el-input-number v-model="form.sort" :min="0" style="width: 100%" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio :value="1">启用</el-radio>
            <el-radio :value="0">停用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmit">确认</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { Search, Plus, Edit, Delete } from '@element-plus/icons-vue'
import {
  getWarehouseLocationList,
  createWarehouseLocation,
  updateWarehouseLocation,
  updateWarehouseLocationStatus,
  deleteWarehouseLocation,
  getWarehouseList
} from '@/api/inventory'

interface LocationItem {
  id: number
  location_code: string
  location_name: string
  warehouse_id: number
  warehouse_name: string
  area: string
  row_no: number
  column_no: number
  layer_no: number
  sort: number
  status: number
}

interface WarehouseItem {
  id: number
  warehouse_name: string
}

const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)
const searchKey = ref('')
const searchWarehouseId = ref<number | null>(null)
const currentId = ref(0)

const locations = ref<LocationItem[]>([])
const warehouses = ref<WarehouseItem[]>([])

const formRef = ref<FormInstance>()

const form = reactive({
  location_code: '',
  location_name: '',
  warehouse_id: null as unknown as number,
  area: '',
  row_no: 0,
  column_no: 0,
  layer_no: 0,
  sort: 0,
  status: 1
})

const rules: FormRules = {
  location_code: [{ required: true, message: '请输入库位编码', trigger: 'blur' }],
  location_name: [{ required: true, message: '请输入库位名称', trigger: 'blur' }],
  warehouse_id: [{ required: true, message: '请选择仓库', trigger: 'change' }]
}

const filteredLocations = computed(() => {
  let result = locations.value
  if (searchKey.value) {
    result = result.filter(l => l.location_name.includes(searchKey.value))
  }
  if (searchWarehouseId.value) {
    result = result.filter(l => l.warehouse_id === searchWarehouseId.value)
  }
  return result
})

async function loadLocations() {
  loading.value = true
  try {
    const res: any = await getWarehouseLocationList()
    locations.value = res.data || []
  } catch {
    ElMessage.error('获取库位列表失败')
  } finally {
    loading.value = false
  }
}

async function loadWarehouses() {
  try {
    const res: any = await getWarehouseList()
    warehouses.value = res.data || []
  } catch {
    ElMessage.error('获取仓库列表失败')
  }
}

function openDialog(row?: LocationItem) {
  isEdit.value = !!row
  if (row) {
    currentId.value = row.id
    form.location_code = row.location_code
    form.location_name = row.location_name
    form.warehouse_id = row.warehouse_id
    form.area = row.area
    form.row_no = row.row_no
    form.column_no = row.column_no
    form.layer_no = row.layer_no
    form.sort = row.sort
    form.status = row.status
  } else {
    currentId.value = 0
  }
  dialogVisible.value = true
}

function resetForm() {
  form.location_code = ''
  form.location_name = ''
  form.warehouse_id = null as unknown as number
  form.area = ''
  form.row_no = 0
  form.column_no = 0
  form.layer_no = 0
  form.sort = 0
  form.status = 1
  formRef.value?.resetFields()
}

async function handleSubmit() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  submitLoading.value = true
  try {
    if (isEdit.value) {
      await updateWarehouseLocation(currentId.value, { ...form })
      ElMessage.success('修改成功')
    } else {
      await createWarehouseLocation({ ...form })
      ElMessage.success('新增成功')
    }
    dialogVisible.value = false
    loadLocations()
  } catch {
  } finally {
    submitLoading.value = false
  }
}

async function handleToggleStatus(row: LocationItem) {
  const newStatus = row.status === 1 ? 0 : 1
  const action = newStatus === 1 ? '启用' : '停用'
  try {
    await ElMessageBox.confirm(`确认${action}库位「${row.location_name}」？`, '提示', { type: 'warning' })
    await updateWarehouseLocationStatus(row.id, newStatus)
    ElMessage.success(`${action}成功`)
    loadLocations()
  } catch {
  }
}

async function handleDelete(row: LocationItem) {
  try {
    await ElMessageBox.confirm(`确认删除库位「${row.location_name}」？`, '提示', { type: 'warning' })
    await deleteWarehouseLocation(row.id)
    ElMessage.success('删除成功')
    loadLocations()
  } catch {
  }
}

onMounted(() => {
  loadLocations()
  loadWarehouses()
})
</script>

<style scoped>
.location-container {
  padding: 20px;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
</style>
