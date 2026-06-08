<template>
  <div class="page-container">
    <div class="filter-bar">
      <el-input
        v-model="searchKey"
        placeholder="搜索职级名称"
        clearable
        style="width: 240px"
        :prefix-icon="Search"
        @clear="fetchList"
        @keyup.enter="fetchList"
      />
      <el-select v-model="queryParams.status" placeholder="状态" clearable style="width: 120px">
        <el-option label="启用" :value="1" />
        <el-option label="禁用" :value="0" />
      </el-select>
      <el-button type="primary" :icon="Search" @click="fetchList">搜索</el-button>
    </div>

    <div class="action-bar">
      <el-button type="primary" :icon="Plus" @click="openDialog()">新增职级</el-button>
    </div>

    <el-table :data="tableData" border stripe row-key="id" v-loading="loading">
      <el-table-column prop="level_code" label="职级编码" width="140" />
      <el-table-column prop="level_name" label="职级名称" width="160" />
      <el-table-column prop="level" label="级别" width="100" align="center" />
      <el-table-column prop="salary_min" label="薪资下限" width="120" align="right">
        <template #default="{ row }">
          ¥{{ row.salary_min?.toLocaleString() || '-' }}
        </template>
      </el-table-column>
      <el-table-column prop="salary_max" label="薪资上限" width="120" align="right">
        <template #default="{ row }">
          ¥{{ row.salary_max?.toLocaleString() || '-' }}
        </template>
      </el-table-column>
      <el-table-column label="状态" width="100" align="center">
        <template #default="{ row }">
          <el-tag :type="row.status === 1 ? 'success' : 'info'">
            {{ row.status === 1 ? '启用' : '禁用' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="description" label="职级描述" min-width="200" show-overflow-tooltip />
      <el-table-column label="操作" width="180" align="center" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" :icon="Edit" @click="openDialog(row)">编辑</el-button>
          <el-button link type="danger" :icon="Delete" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-pagination
      v-model:current-page="queryParams.page"
      v-model:page-size="queryParams.pageSize"
      :total="total"
      :page-sizes="[10, 20, 50, 100]"
      layout="total, sizes, prev, pager, next, jumper"
      class="pagination"
      @size-change="fetchList"
      @current-change="fetchList"
    />

    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑职级' : '新增职级'"
      width="560px"
      :close-on-click-modal="false"
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="职级编码" prop="level_code">
          <el-input v-model="form.level_code" placeholder="请输入职级编码" />
        </el-form-item>
        <el-form-item label="职级名称" prop="level_name">
          <el-input v-model="form.level_name" placeholder="请输入职级名称" />
        </el-form-item>
        <el-form-item label="级别" prop="level">
          <el-input-number v-model="form.level" :min="1" :max="100" style="width: 100%" />
        </el-form-item>
        <el-form-item label="薪资下限" prop="salary_min">
          <el-input-number
            v-model="form.salary_min"
            :min="0"
            :precision="2"
            :step="1000"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="薪资上限" prop="salary_max">
          <el-input-number
            v-model="form.salary_max"
            :min="0"
            :precision="2"
            :step="1000"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio :value="1">启用</el-radio>
            <el-radio :value="0">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="职级描述" prop="description">
          <el-input v-model="form.description" type="textarea" :rows="3" placeholder="请输入职级描述" />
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
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { Search, Plus, Edit, Delete } from '@element-plus/icons-vue'
import {
  getPositionLevelList,
  createPositionLevel,
  updatePositionLevel,
  deletePositionLevel
} from '@/api/hr'

interface PositionLevelItem {
  id: number
  level_code: string
  level_name: string
  level: number
  salary_min: number
  salary_max: number
  status: number
  description: string
}

const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)
const searchKey = ref('')
const currentId = ref(0)
const total = ref(0)
const tableData = ref<PositionLevelItem[]>([])

const formRef = ref<FormInstance>()

const queryParams = reactive({
  status: undefined as number | undefined,
  page: 1,
  pageSize: 10
})

const form = reactive({
  level_code: '',
  level_name: '',
  level: 1,
  salary_min: 0,
  salary_max: 0,
  status: 1,
  description: ''
})

const rules: FormRules = {
  level_code: [{ required: true, message: '请输入职级编码', trigger: 'blur' }],
  level_name: [{ required: true, message: '请输入职级名称', trigger: 'blur' }],
  level: [{ required: true, message: '请输入级别', trigger: 'blur' }]
}

async function fetchList() {
  loading.value = true
  try {
    const params: any = { ...queryParams }
    if (searchKey.value) params.keyword = searchKey.value
    const res: any = await getPositionLevelList(params)
    tableData.value = res.data?.list || res.data || []
    total.value = res.data?.total || tableData.value.length
  } catch {
    ElMessage.error('获取职级列表失败')
  } finally {
    loading.value = false
  }
}

function openDialog(row?: PositionLevelItem) {
  isEdit.value = !!row
  if (row) {
    currentId.value = row.id
    form.level_code = row.level_code
    form.level_name = row.level_name
    form.level = row.level
    form.salary_min = row.salary_min || 0
    form.salary_max = row.salary_max || 0
    form.status = row.status
    form.description = row.description || ''
  } else {
    currentId.value = 0
  }
  dialogVisible.value = true
}

function resetForm() {
  form.level_code = ''
  form.level_name = ''
  form.level = 1
  form.salary_min = 0
  form.salary_max = 0
  form.status = 1
  form.description = ''
  formRef.value?.resetFields()
}

async function handleSubmit() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  submitLoading.value = true
  try {
    if (isEdit.value) {
      await updatePositionLevel(currentId.value, { ...form })
      ElMessage.success('修改成功')
    } else {
      await createPositionLevel({ ...form })
      ElMessage.success('新增成功')
    }
    dialogVisible.value = false
    fetchList()
  } catch {
  } finally {
    submitLoading.value = false
  }
}

async function handleDelete(row: PositionLevelItem) {
  try {
    await ElMessageBox.confirm(`确认删除职级「${row.level_name}」？`, '提示', { type: 'warning' })
    await deletePositionLevel(row.id)
    ElMessage.success('删除成功')
    fetchList()
  } catch {
  }
}

onMounted(() => {
  fetchList()
})
</script>

<style scoped>
.page-container {
  padding: 20px;
}

.filter-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}

.action-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
}

.pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}
</style>
