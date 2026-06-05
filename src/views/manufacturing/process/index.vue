<template>
  <div class="process-container">
    <div class="toolbar">
      <el-input
        v-model="searchKey"
        placeholder="搜索工序名称"
        clearable
        style="width: 240px"
        :prefix-icon="Search"
        @clear="loadProcesses"
        @keyup.enter="loadProcesses"
      />
      <el-select v-model="searchWorkcenterId" placeholder="选择工作中心" clearable style="width: 180px; margin-left: 10px">
        <el-option
          v-for="wc in workcenters"
          :key="wc.id"
          :label="wc.workcenter_name"
          :value="wc.id"
        />
      </el-select>
      <el-button type="primary" :icon="Plus" @click="openDialog()">新增工序</el-button>
    </div>

    <el-table :data="filteredProcesses" border stripe row-key="id" v-loading="loading">
      <el-table-column prop="process_code" label="工序编码" width="140" />
      <el-table-column prop="process_name" label="工序名称" min-width="180" />
      <el-table-column prop="workcenter_name" label="所属工作中心" width="140" align="center" />
      <el-table-column prop="standard_hour" label="标准工时" width="100" align="right">
        <template #default="{ row }">{{ row.standard_hour?.toFixed(2) }}</template>
      </el-table-column>
      <el-table-column prop="standard_cost" label="标准成本" width="100" align="right">
        <template #default="{ row }">{{ row.standard_cost?.toFixed(2) }}</template>
      </el-table-column>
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
      :title="isEdit ? '编辑工序' : '新增工序'"
      width="600px"
      :close-on-click-modal="false"
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="工序编码" prop="process_code">
              <el-input v-model="form.process_code" placeholder="请输入工序编码" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="工序名称" prop="process_name">
              <el-input v-model="form.process_name" placeholder="请输入工序名称" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="所属工作中心" prop="workcenter_id">
          <el-select v-model="form.workcenter_id" placeholder="请选择工作中心" style="width: 100%" filterable>
            <el-option
              v-for="wc in workcenters"
              :key="wc.id"
              :label="wc.workcenter_name"
              :value="wc.id"
            />
          </el-select>
        </el-form-item>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="标准工时" prop="standard_hour">
              <el-input-number v-model="form.standard_hour" :min="0" :precision="2" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="标准成本" prop="standard_cost">
              <el-input-number v-model="form.standard_cost" :min="0" :precision="2" style="width: 100%" />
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
  getProcessList,
  createProcess,
  updateProcess,
  updateProcessStatus,
  deleteProcess,
  getWorkcenterList
} from '@/api/manufacturing'

interface ProcessItem {
  id: number
  process_code: string
  process_name: string
  workcenter_id: number
  workcenter_name: string
  standard_hour: number
  standard_cost: number
  sort: number
  status: number
  remark: string
}

interface WorkcenterItem {
  id: number
  workcenter_name: string
}

const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)
const searchKey = ref('')
const searchWorkcenterId = ref<number | null>(null)
const currentId = ref(0)

const processes = ref<ProcessItem[]>([])
const workcenters = ref<WorkcenterItem[]>([])

const formRef = ref<FormInstance>()

const form = reactive({
  process_code: '',
  process_name: '',
  workcenter_id: null as unknown as number,
  standard_hour: 0,
  standard_cost: 0,
  sort: 0,
  status: 1,
  remark: ''
})

const rules: FormRules = {
  process_code: [{ required: true, message: '请输入工序编码', trigger: 'blur' }],
  process_name: [{ required: true, message: '请输入工序名称', trigger: 'blur' }],
  workcenter_id: [{ required: true, message: '请选择工作中心', trigger: 'change' }]
}

const filteredProcesses = computed(() => {
  let list = processes.value
  if (searchKey.value) {
    list = list.filter(s => s.process_name.includes(searchKey.value) || s.process_code.includes(searchKey.value))
  }
  if (searchWorkcenterId.value !== null) {
    list = list.filter(s => s.workcenter_id === searchWorkcenterId.value)
  }
  return list
})

async function loadProcesses() {
  loading.value = true
  try {
    const res: any = await getProcessList()
    processes.value = res.data || []
  } catch {
    ElMessage.error('获取工序列表失败')
  } finally {
    loading.value = false
  }
}

async function loadWorkcenters() {
  try {
    const res: any = await getWorkcenterList()
    workcenters.value = (res.data || []).filter((wc: any) => wc.status === 1)
  } catch {
    ElMessage.error('获取工作中心列表失败')
  }
}

function openDialog(row?: ProcessItem) {
  isEdit.value = !!row
  if (row) {
    currentId.value = row.id
    form.process_code = row.process_code
    form.process_name = row.process_name
    form.workcenter_id = row.workcenter_id
    form.standard_hour = row.standard_hour
    form.standard_cost = row.standard_cost
    form.sort = row.sort
    form.status = row.status
    form.remark = row.remark || ''
  } else {
    currentId.value = 0
  }
  dialogVisible.value = true
}

function resetForm() {
  form.process_code = ''
  form.process_name = ''
  form.workcenter_id = null as unknown as number
  form.standard_hour = 0
  form.standard_cost = 0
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
      await updateProcess(currentId.value, { ...form })
      ElMessage.success('修改成功')
    } else {
      await createProcess({ ...form })
      ElMessage.success('新增成功')
    }
    dialogVisible.value = false
    loadProcesses()
  } catch {
  } finally {
    submitLoading.value = false
  }
}

async function handleToggleStatus(row: ProcessItem) {
  const newStatus = row.status === 1 ? 0 : 1
  const action = newStatus === 1 ? '启用' : '停用'
  try {
    await ElMessageBox.confirm(`确认${action}工序「${row.process_name}」？`, '提示', { type: 'warning' })
    await updateProcessStatus(row.id, newStatus)
    ElMessage.success(`${action}成功`)
    loadProcesses()
  } catch {
  }
}

async function handleDelete(row: ProcessItem) {
  try {
    await ElMessageBox.confirm(`确认删除工序「${row.process_name}」？`, '提示', { type: 'warning' })
    await deleteProcess(row.id)
    ElMessage.success('删除成功')
    loadProcesses()
  } catch {
  }
}

onMounted(() => {
  loadProcesses()
  loadWorkcenters()
})
</script>

<style scoped>
.process-container {
  padding: 20px;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
</style>
