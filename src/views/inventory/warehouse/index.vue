<template>
  <div class="warehouse-container">
    <div class="toolbar">
      <el-input
        v-model="searchKey"
        placeholder="搜索仓库名称"
        clearable
        style="width: 240px"
        :prefix-icon="Search"
        @clear="loadWarehouses"
        @keyup.enter="loadWarehouses"
      />
      <el-button type="primary" :icon="Plus" @click="openDialog()">新增仓库</el-button>
    </div>

    <el-table :data="filteredWarehouses" border stripe row-key="id" v-loading="loading">
      <el-table-column prop="warehouse_code" label="仓库编码" width="140" />
      <el-table-column prop="warehouse_name" label="仓库名称" min-width="180" />
      <el-table-column prop="warehouse_type" label="仓库类型" width="120" align="center">
        <template #default="{ row }">
          <el-tag :type="getWarehouseTypeTag(row.warehouse_type)">{{ row.warehouse_type }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="manager" label="负责人" width="100" />
      <el-table-column prop="contact_phone" label="联系电话" width="130" />
      <el-table-column prop="address" label="地址" min-width="200" show-overflow-tooltip />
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
      :title="isEdit ? '编辑仓库' : '新增仓库'"
      width="600px"
      :close-on-click-modal="false"
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="仓库编码" prop="warehouse_code">
          <el-input v-model="form.warehouse_code" placeholder="请输入仓库编码" />
        </el-form-item>
        <el-form-item label="仓库名称" prop="warehouse_name">
          <el-input v-model="form.warehouse_name" placeholder="请输入仓库名称" />
        </el-form-item>
        <el-form-item label="仓库类型" prop="warehouse_type">
          <el-select v-model="form.warehouse_type" placeholder="请选择仓库类型" style="width: 100%">
            <el-option label="原材料仓库" value="原材料仓库" />
            <el-option label="成品仓库" value="成品仓库" />
            <el-option label="半成品仓库" value="半成品仓库" />
          </el-select>
        </el-form-item>
        <el-form-item label="负责人" prop="manager">
          <el-input v-model="form.manager" placeholder="请输入负责人" />
        </el-form-item>
        <el-form-item label="联系电话" prop="contact_phone">
          <el-input v-model="form.contact_phone" placeholder="请输入联系电话" />
        </el-form-item>
        <el-form-item label="地址" prop="address">
          <el-input v-model="form.address" type="textarea" :rows="2" placeholder="请输入地址" />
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
  getWarehouseList,
  createWarehouse,
  updateWarehouse,
  updateWarehouseStatus,
  deleteWarehouse
} from '@/api/inventory'

interface WarehouseItem {
  id: number
  warehouse_code: string
  warehouse_name: string
  warehouse_type: string
  manager: string
  contact_phone: string
  address: string
  sort: number
  status: number
}

const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)
const searchKey = ref('')
const currentId = ref(0)

const warehouses = ref<WarehouseItem[]>([])

const formRef = ref<FormInstance>()

const form = reactive({
  warehouse_code: '',
  warehouse_name: '',
  warehouse_type: '',
  manager: '',
  contact_phone: '',
  address: '',
  sort: 0,
  status: 1
})

const rules: FormRules = {
  warehouse_code: [{ required: true, message: '请输入仓库编码', trigger: 'blur' }],
  warehouse_name: [{ required: true, message: '请输入仓库名称', trigger: 'blur' }],
  warehouse_type: [{ required: true, message: '请选择仓库类型', trigger: 'change' }]
}

const filteredWarehouses = computed(() => {
  if (!searchKey.value) return warehouses.value
  return warehouses.value.filter(w => w.warehouse_name.includes(searchKey.value))
})

function getWarehouseTypeTag(type: string): 'primary' | 'success' | 'warning' | 'info' | 'danger' {
  const map: Record<string, 'primary' | 'success' | 'warning' | 'info' | 'danger'> = {
    '原材料仓库': 'primary',
    '成品仓库': 'success',
    '半成品仓库': 'warning'
  }
  return map[type] || 'info'
}

async function loadWarehouses() {
  loading.value = true
  try {
    const res: any = await getWarehouseList()
    warehouses.value = res.data || []
  } catch {
    ElMessage.error('获取仓库列表失败')
  } finally {
    loading.value = false
  }
}

function openDialog(row?: WarehouseItem) {
  isEdit.value = !!row
  if (row) {
    currentId.value = row.id
    form.warehouse_code = row.warehouse_code
    form.warehouse_name = row.warehouse_name
    form.warehouse_type = row.warehouse_type
    form.manager = row.manager
    form.contact_phone = row.contact_phone
    form.address = row.address
    form.sort = row.sort
    form.status = row.status
  } else {
    currentId.value = 0
  }
  dialogVisible.value = true
}

function resetForm() {
  form.warehouse_code = ''
  form.warehouse_name = ''
  form.warehouse_type = ''
  form.manager = ''
  form.contact_phone = ''
  form.address = ''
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
      await updateWarehouse(currentId.value, { ...form })
      ElMessage.success('修改成功')
    } else {
      await createWarehouse({ ...form })
      ElMessage.success('新增成功')
    }
    dialogVisible.value = false
    loadWarehouses()
  } catch {
  } finally {
    submitLoading.value = false
  }
}

async function handleToggleStatus(row: WarehouseItem) {
  const newStatus = row.status === 1 ? 0 : 1
  const action = newStatus === 1 ? '启用' : '停用'
  try {
    await ElMessageBox.confirm(`确认${action}仓库「${row.warehouse_name}」？`, '提示', { type: 'warning' })
    await updateWarehouseStatus(row.id, newStatus)
    ElMessage.success(`${action}成功`)
    loadWarehouses()
  } catch {
  }
}

async function handleDelete(row: WarehouseItem) {
  try {
    await ElMessageBox.confirm(`确认删除仓库「${row.warehouse_name}」？`, '提示', { type: 'warning' })
    await deleteWarehouse(row.id)
    ElMessage.success('删除成功')
    loadWarehouses()
  } catch {
  }
}

onMounted(() => {
  loadWarehouses()
})
</script>

<style scoped>
.warehouse-container {
  padding: 20px;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
</style>
