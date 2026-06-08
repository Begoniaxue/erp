<template>
  <div class="page-container">
    <div class="filter-bar">
      <el-input
        v-model="searchKey"
        placeholder="搜索岗位名称/编码"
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
      <el-button type="primary" :icon="Plus" @click="openDialog()">新增岗位</el-button>
    </div>

    <el-table :data="tableData" border stripe row-key="id" v-loading="loading">
      <el-table-column prop="position_code" label="岗位编码" width="140" />
      <el-table-column prop="position_name" label="岗位名称" min-width="180" />
      <el-table-column prop="dept_name" label="所属部门" width="140" />
      <el-table-column prop="sort" label="排序" width="80" align="center" />
      <el-table-column label="状态" width="100" align="center">
        <template #default="{ row }">
          <el-tag :type="row.status === 1 ? 'success' : 'info'">
            {{ row.status === 1 ? '启用' : '禁用' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="description" label="岗位描述" min-width="200" show-overflow-tooltip />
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
      :title="isEdit ? '编辑岗位' : '新增岗位'"
      width="560px"
      :close-on-click-modal="false"
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="岗位编码" prop="position_code">
          <el-input v-model="form.position_code" placeholder="请输入岗位编码" />
        </el-form-item>
        <el-form-item label="岗位名称" prop="position_name">
          <el-input v-model="form.position_name" placeholder="请输入岗位名称" />
        </el-form-item>
        <el-form-item label="所属部门" prop="dept_id">
          <el-tree-select
            v-model="form.dept_id"
            :data="deptTree"
            :props="{ label: 'dept_name', value: 'id', children: 'children' } as any"
            placeholder="请选择部门"
            check-strictly
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="排序" prop="sort">
          <el-input-number v-model="form.sort" :min="0" :max="999" style="width: 100%" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio :value="1">启用</el-radio>
            <el-radio :value="0">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="岗位描述" prop="description">
          <el-input v-model="form.description" type="textarea" :rows="3" placeholder="请输入岗位描述" />
        </el-form-item>
        <el-form-item label="岗位职责" prop="responsibility">
          <el-input v-model="form.responsibility" type="textarea" :rows="4" placeholder="请输入岗位职责" />
        </el-form-item>
        <el-form-item label="任职要求" prop="requirement">
          <el-input v-model="form.requirement" type="textarea" :rows="4" placeholder="请输入任职要求" />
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
  getPositionList,
  createPosition,
  updatePosition,
  deletePosition
} from '@/api/hr'
import { getDeptTree } from '@/api/dept'

interface PositionItem {
  id: number
  position_code: string
  position_name: string
  dept_id: number
  dept_name: string
  sort: number
  status: number
  description: string
  responsibility: string
  requirement: string
}

const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)
const searchKey = ref('')
const currentId = ref(0)
const total = ref(0)
const tableData = ref<PositionItem[]>([])
const deptTree = ref<any[]>([])

const formRef = ref<FormInstance>()

const queryParams = reactive({
  status: undefined as number | undefined,
  page: 1,
  pageSize: 10
})

const form = reactive({
  position_code: '',
  position_name: '',
  dept_id: undefined as number | undefined,
  sort: 0,
  status: 1,
  description: '',
  responsibility: '',
  requirement: ''
})

const rules: FormRules = {
  position_code: [{ required: true, message: '请输入岗位编码', trigger: 'blur' }],
  position_name: [{ required: true, message: '请输入岗位名称', trigger: 'blur' }],
  dept_id: [{ required: true, message: '请选择所属部门', trigger: 'change' }]
}

async function fetchDeptTree() {
  try {
    const res: any = await getDeptTree()
    deptTree.value = res.data || []
  } catch {
    ElMessage.error('获取部门树失败')
  }
}

async function fetchList() {
  loading.value = true
  try {
    const params: any = { ...queryParams }
    if (searchKey.value) params.keyword = searchKey.value
    const res: any = await getPositionList(params)
    tableData.value = res.data?.list || res.data || []
    total.value = res.data?.total || tableData.value.length
  } catch {
    ElMessage.error('获取岗位列表失败')
  } finally {
    loading.value = false
  }
}

function openDialog(row?: PositionItem) {
  isEdit.value = !!row
  if (row) {
    currentId.value = row.id
    form.position_code = row.position_code
    form.position_name = row.position_name
    form.dept_id = row.dept_id
    form.sort = row.sort
    form.status = row.status
    form.description = row.description || ''
    form.responsibility = row.responsibility || ''
    form.requirement = row.requirement || ''
  } else {
    currentId.value = 0
  }
  dialogVisible.value = true
}

function resetForm() {
  form.position_code = ''
  form.position_name = ''
  form.dept_id = undefined
  form.sort = 0
  form.status = 1
  form.description = ''
  form.responsibility = ''
  form.requirement = ''
  formRef.value?.resetFields()
}

async function handleSubmit() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  submitLoading.value = true
  try {
    if (isEdit.value) {
      await updatePosition(currentId.value, { ...form })
      ElMessage.success('修改成功')
    } else {
      await createPosition({ ...form })
      ElMessage.success('新增成功')
    }
    dialogVisible.value = false
    fetchList()
  } catch {
  } finally {
    submitLoading.value = false
  }
}

async function handleDelete(row: PositionItem) {
  try {
    await ElMessageBox.confirm(`确认删除岗位「${row.position_name}」？`, '提示', { type: 'warning' })
    await deletePosition(row.id)
    ElMessage.success('删除成功')
    fetchList()
  } catch {
  }
}

onMounted(() => {
  fetchDeptTree()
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
