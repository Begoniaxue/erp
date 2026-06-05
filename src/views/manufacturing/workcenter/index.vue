<template>
  <div class="workcenter-container">
    <div class="toolbar">
      <el-input
        v-model="searchKey"
        placeholder="搜索工作中心名称"
        clearable
        style="width: 240px"
        :prefix-icon="Search"
        @clear="loadWorkcenters"
        @keyup.enter="loadWorkcenters"
      />
      <el-select v-model="searchType" placeholder="工作中心类型" clearable style="width: 150px; margin-left: 10px">
        <el-option label="加工" value="加工" />
        <el-option label="装配" value="装配" />
        <el-option label="包装" value="包装" />
      </el-select>
      <el-button type="primary" :icon="Plus" @click="openDialog()">新增工作中心</el-button>
    </div>

    <el-table :data="filteredWorkcenters" border stripe row-key="id" v-loading="loading">
      <el-table-column prop="workcenter_code" label="工作中心编码" width="140" />
      <el-table-column prop="workcenter_name" label="工作中心名称" min-width="180" />
      <el-table-column prop="workcenter_type" label="工作中心类型" width="120" align="center">
        <template #default="{ row }">
          <el-tag :type="getTypeTagType(row.workcenter_type)">{{ row.workcenter_type }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="capacity" label="产能" width="100" align="right" />
      <el-table-column prop="capacity_unit" label="产能单位" width="100" align="center" />
      <el-table-column prop="manager" label="负责人" width="100" align="center" />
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
      :title="isEdit ? '编辑工作中心' : '新增工作中心'"
      width="600px"
      :close-on-click-modal="false"
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="工作中心编码" prop="workcenter_code">
              <el-input v-model="form.workcenter_code" placeholder="请输入工作中心编码" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="工作中心名称" prop="workcenter_name">
              <el-input v-model="form.workcenter_name" placeholder="请输入工作中心名称" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="工作中心类型" prop="workcenter_type">
              <el-select v-model="form.workcenter_type" placeholder="请选择类型" style="width: 100%">
                <el-option label="加工" value="加工" />
                <el-option label="装配" value="装配" />
                <el-option label="包装" value="包装" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="负责人" prop="manager">
              <el-input v-model="form.manager" placeholder="请输入负责人" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="产能" prop="capacity">
              <el-input-number v-model="form.capacity" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="产能单位" prop="capacity_unit">
              <el-input v-model="form.capacity_unit" placeholder="如：件/小时" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="排序" prop="sort">
              <el-input-number v-model="form.sort" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态" prop="status">
              <el-radio-group v-model="form.status">
                <el-radio :value="1">启用</el-radio>
                <el-radio :value="0">停用</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" type="textarea" :rows="2" placeholder="请输入备注" />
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
  getWorkcenterList,
  createWorkcenter,
  updateWorkcenter,
  updateWorkcenterStatus,
  deleteWorkcenter
} from '@/api/manufacturing'

interface WorkcenterItem {
  id: number
  workcenter_code: string
  workcenter_name: string
  workcenter_type: string
  capacity: number
  capacity_unit: string
  manager: string
  sort: number
  status: number
  remark: string
}

const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)
const searchKey = ref('')
const searchType = ref('')
const currentId = ref(0)

const workcenters = ref<WorkcenterItem[]>([])

const formRef = ref<FormInstance>()

const form = reactive({
  workcenter_code: '',
  workcenter_name: '',
  workcenter_type: '',
  capacity: 0,
  capacity_unit: '',
  manager: '',
  sort: 0,
  status: 1,
  remark: ''
})

const rules: FormRules = {
  workcenter_code: [{ required: true, message: '请输入工作中心编码', trigger: 'blur' }],
  workcenter_name: [{ required: true, message: '请输入工作中心名称', trigger: 'blur' }],
  workcenter_type: [{ required: true, message: '请选择工作中心类型', trigger: 'change' }]
}

const filteredWorkcenters = computed(() => {
  let list = workcenters.value
  if (searchKey.value) {
    list = list.filter(s => s.workcenter_name.includes(searchKey.value) || s.workcenter_code.includes(searchKey.value))
  }
  if (searchType.value) {
    list = list.filter(s => s.workcenter_type === searchType.value)
  }
  return list
})

function getTypeTagType(type: string): 'primary' | 'success' | 'warning' | 'info' | 'danger' | undefined {
  const map: Record<string, 'primary' | 'success' | 'warning' | 'info' | 'danger'> = {
    '加工': 'primary',
    '装配': 'success',
    '包装': 'warning'
  }
  return map[type] || 'info'
}

async function loadWorkcenters() {
  loading.value = true
  try {
    const res: any = await getWorkcenterList()
    workcenters.value = res.data || []
  } catch {
    ElMessage.error('获取工作中心列表失败')
  } finally {
    loading.value = false
  }
}

function openDialog(row?: WorkcenterItem) {
  isEdit.value = !!row
  if (row) {
    currentId.value = row.id
    form.workcenter_code = row.workcenter_code
    form.workcenter_name = row.workcenter_name
    form.workcenter_type = row.workcenter_type
    form.capacity = row.capacity
    form.capacity_unit = row.capacity_unit
    form.manager = row.manager
    form.sort = row.sort
    form.status = row.status
    form.remark = row.remark || ''
  } else {
    currentId.value = 0
  }
  dialogVisible.value = true
}

function resetForm() {
  form.workcenter_code = ''
  form.workcenter_name = ''
  form.workcenter_type = ''
  form.capacity = 0
  form.capacity_unit = ''
  form.manager = ''
  form.sort = 0
  form.status = 1
  form.remark = ''
  formRef.value?.resetFields()
}

async function handleSubmit() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  submitLoading.value = true
  try {
    if (isEdit.value) {
      await updateWorkcenter(currentId.value, { ...form })
      ElMessage.success('修改成功')
    } else {
      await createWorkcenter({ ...form })
      ElMessage.success('新增成功')
    }
    dialogVisible.value = false
    loadWorkcenters()
  } catch {
  } finally {
    submitLoading.value = false
  }
}

async function handleToggleStatus(row: WorkcenterItem) {
  const newStatus = row.status === 1 ? 0 : 1
  const action = newStatus === 1 ? '启用' : '停用'
  try {
    await ElMessageBox.confirm(`确认${action}工作中心「${row.workcenter_name}」？`, '提示', { type: 'warning' })
    await updateWorkcenterStatus(row.id, newStatus)
    ElMessage.success(`${action}成功`)
    loadWorkcenters()
  } catch {
  }
}

async function handleDelete(row: WorkcenterItem) {
  try {
    await ElMessageBox.confirm(`确认删除工作中心「${row.workcenter_name}」？`, '提示', { type: 'warning' })
    await deleteWorkcenter(row.id)
    ElMessage.success('删除成功')
    loadWorkcenters()
  } catch {
  }
}

onMounted(() => {
  loadWorkcenters()
})
</script>

<style scoped>
.workcenter-container {
  padding: 20px;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
</style>
