<template>
  <div class="page-container">
    <div class="filter-bar">
      <el-tree-select
        v-model="queryParams.dept_id"
        :data="deptTree"
        :props="{ label: 'dept_name', value: 'id', children: 'children' }"
        placeholder="选择部门"
        clearable
        check-strictly
        style="width: 200px"
      />
      <el-select v-model="queryParams.status" placeholder="状态" clearable style="width: 120px">
        <el-option label="在职" :value="1" />
        <el-option label="离职" :value="0" />
      </el-select>
      <el-input v-model="queryParams.keyword" placeholder="工号/姓名/手机号" clearable style="width: 220px" @keyup.enter="handleSearch" />
      <el-button type="primary" @click="handleSearch">搜索</el-button>
      <el-button @click="handleReset">重置</el-button>
    </div>

    <div class="action-bar">
      <el-button type="primary" v-permission="'system:employee:add'" @click="handleAdd">新增</el-button>
      <el-button type="success" v-permission="'system:employee:import'" @click="importVisible = true">导入</el-button>
      <el-button type="warning" v-permission="'system:employee:export'" @click="handleExport">导出</el-button>
    </div>

    <el-table v-loading="loading" :data="tableData" border stripe>
      <el-table-column prop="emp_no" label="工号" width="100" />
      <el-table-column prop="emp_name" label="姓名" width="100" />
      <el-table-column prop="gender" label="性别" width="70" align="center">
        <template #default="{ row }">{{ row.gender === 1 ? '男' : '女' }}</template>
      </el-table-column>
      <el-table-column prop="phone" label="手机号" width="130" />
      <el-table-column prop="dept_name" label="部门" min-width="120" />
      <el-table-column prop="position" label="岗位" min-width="120" />
      <el-table-column prop="hire_date" label="入职日期" width="120" />
      <el-table-column prop="status" label="状态" width="90" align="center">
        <template #default="{ row }">
          <el-switch
            :model-value="row.status === 1"
            @change="(val: boolean) => handleStatusChange(row, val)"
            v-permission="'system:employee:add'"
          />
        </template>
      </el-table-column>
      <el-table-column label="操作" width="140" fixed="right" align="center">
        <template #default="{ row }">
          <el-button link type="primary" v-permission="'system:employee:add'" @click="handleEdit(row)">编辑</el-button>
          <el-button link type="danger" v-permission="'system:employee:add'" @click="handleDelete(row)">删除</el-button>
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

    <el-drawer v-model="drawerVisible" :title="isEdit ? '编辑员工' : '新增员工'" size="560px" :close-on-click-modal="false">
      <el-form ref="formRef" :model="form" :rules="formRules" label-width="80px">
        <el-divider content-position="left">基本信息</el-divider>
        <el-form-item label="姓名" prop="emp_name">
          <el-input v-model="form.emp_name" placeholder="请输入姓名" />
        </el-form-item>
        <el-form-item label="工号" prop="emp_no">
          <el-input v-model="form.emp_no" placeholder="请输入工号" />
        </el-form-item>
        <el-form-item label="性别" prop="gender">
          <el-radio-group v-model="form.gender">
            <el-radio :value="1">男</el-radio>
            <el-radio :value="0">女</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="form.phone" placeholder="请输入手机号" />
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="form.email" placeholder="请输入邮箱" />
        </el-form-item>

        <el-divider content-position="left">岗位信息</el-divider>
        <el-form-item label="部门" prop="dept_id">
          <el-tree-select
            v-model="form.dept_id"
            :data="deptTree"
            :props="{ label: 'dept_name', value: 'id', children: 'children' }"
            placeholder="请选择部门"
            check-strictly
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="岗位" prop="position">
          <el-input v-model="form.position" placeholder="请输入岗位" />
        </el-form-item>
        <el-form-item label="入职日期" prop="hire_date">
          <el-date-picker v-model="form.hire_date" type="date" value-format="YYYY-MM-DD" placeholder="请选择入职日期" style="width: 100%" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio :value="1">在职</el-radio>
            <el-radio :value="0">离职</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-divider content-position="left">附件</el-divider>
        <el-form-item label="附件">
          <el-upload
            :action="''"
            :http-request="(opts: any) => handleUpload(opts)"
            :file-list="fileList"
            :on-remove="handleAttachmentRemove"
            :limit="5"
            multiple
          >
            <el-button size="small" type="primary">点击上传</el-button>
            <template #tip>
              <div class="el-upload__tip">最多上传5个文件</div>
            </template>
          </el-upload>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="drawerVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmit">确定</el-button>
      </template>
    </el-drawer>

    <el-dialog v-model="importVisible" title="导入员工" width="440px" :close-on-click-modal="false">
      <el-upload
        ref="importUploadRef"
        :action="''"
        :http-request="(opts: any) => handleImportUpload(opts)"
        :limit="1"
        accept=".xlsx,.xls"
        :auto-upload="false"
        :on-change="handleImportFileChange"
      >
        <el-button type="primary">选择文件</el-button>
        <template #tip>
          <div class="el-upload__tip">仅支持 .xlsx / .xls 格式</div>
        </template>
      </el-upload>
      <template #footer>
        <el-button @click="importVisible = false">取消</el-button>
        <el-button type="primary" :loading="importLoading" @click="handleImportSubmit">确认导入</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules, type UploadRequestOptions } from 'element-plus'
import { extractDate } from '@/utils/date'
import {
  getEmployeeList,
  createEmployee,
  updateEmployee,
  updateEmployeeStatus,
  deleteEmployee,
  importEmployees,
  exportEmployees,
  uploadAttachment,
  getAttachments,
  deleteAttachment,
} from '@/api/employee'
import { getDeptTree } from '@/api/dept'

const loading = ref(false)
const submitLoading = ref(false)
const importLoading = ref(false)
const drawerVisible = ref(false)
const importVisible = ref(false)
const isEdit = ref(false)
const editId = ref<number>(0)
const total = ref(0)
const tableData = ref<any[]>([])
const deptTree = ref<any[]>([])
const fileList = ref<any[]>([])
const importFile = ref<File | null>(null)
const formRef = ref<FormInstance>()
const importUploadRef = ref<any>()

const queryParams = reactive({
  dept_id: undefined as number | undefined,
  status: undefined as number | undefined,
  keyword: '',
  page: 1,
  pageSize: 10,
})

const form = reactive({
  emp_name: '',
  emp_no: '',
  gender: 1,
  phone: '',
  email: '',
  dept_id: undefined as number | undefined,
  position: '',
  hire_date: '',
  status: 1,
})

const formRules: FormRules = {
  emp_name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  emp_no: [{ required: true, message: '请输入工号', trigger: 'blur' }],
  gender: [{ required: true, message: '请选择性别', trigger: 'change' }],
  phone: [{ required: true, message: '请输入手机号', trigger: 'blur' }],
  dept_id: [{ required: true, message: '请选择部门', trigger: 'change' }],
  hire_date: [{ required: true, message: '请选择入职日期', trigger: 'change' }],
}

function resetForm() {
  form.emp_name = ''
  form.emp_no = ''
  form.gender = 1
  form.phone = ''
  form.email = ''
  form.dept_id = undefined
  form.position = ''
  form.hire_date = ''
  form.status = 1
  fileList.value = []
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
    const res: any = await getEmployeeList(queryParams)
    tableData.value = res.data?.list || []
    total.value = res.data?.total || 0
  } catch {
    ElMessage.error('获取员工列表失败')
  } finally {
    loading.value = false
  }
}

async function fetchAttachments(empId: number) {
  try {
    const res: any = await getAttachments(empId)
    fileList.value = (res.data || []).map((item: any) => ({
      name: item.file_name || item.name,
      uid: item.id,
      url: item.url,
      ...item,
    }))
  } catch {
    fileList.value = []
  }
}

function handleSearch() {
  queryParams.page = 1
  fetchList()
}

function handleReset() {
  queryParams.dept_id = undefined
  queryParams.status = undefined
  queryParams.keyword = ''
  queryParams.page = 1
  fetchList()
}

function handleAdd() {
  isEdit.value = false
  editId.value = 0
  resetForm()
  formRef.value?.resetFields()
  drawerVisible.value = true
}

async function handleEdit(row: any) {
  isEdit.value = true
  editId.value = row.id
  form.emp_name = row.emp_name
  form.emp_no = row.emp_no
  form.gender = row.gender
  form.phone = row.phone
  form.email = row.email || ''
  form.dept_id = row.dept_id
  form.position = row.position || ''
  form.hire_date = extractDate(row.hire_date)
  form.status = row.status
  await fetchAttachments(row.id)
  drawerVisible.value = true
}

async function handleSubmit() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  submitLoading.value = true
  try {
    if (isEdit.value) {
      await updateEmployee(editId.value, { ...form })
      ElMessage.success('更新成功')
    } else {
      const res: any = await createEmployee({ ...form })
      ElMessage.success('新增成功')
    }
    drawerVisible.value = false
    fetchList()
  } catch {
  } finally {
    submitLoading.value = false
  }
}

async function handleStatusChange(row: any, val: boolean) {
  const status = val ? 1 : 0
  try {
    await updateEmployeeStatus(row.id, status)
    ElMessage.success('状态更新成功')
    fetchList()
  } catch {
  }
}

async function handleDelete(row: any) {
  try {
    await ElMessageBox.confirm(`确定删除员工「${row.emp_name}」吗？`, '提示', { type: 'warning' })
    await deleteEmployee(row.id)
    ElMessage.success('删除成功')
    fetchList()
  } catch {
  }
}

async function handleUpload(opts: UploadRequestOptions) {
  if (!isEdit.value || !editId.value) {
    ElMessage.warning('请先保存员工信息后再上传附件')
    return
  }
  try {
    await uploadAttachment(editId.value, opts.file)
    ElMessage.success('上传成功')
    fetchAttachments(editId.value)
  } catch {
    ElMessage.error('上传失败')
  }
}

async function handleAttachmentRemove(file: any) {
  if (!isEdit.value || !editId.value) return
  try {
    await deleteAttachment(editId.value, file.uid || file.id)
    ElMessage.success('删除附件成功')
  } catch {
    ElMessage.error('删除附件失败')
  }
}

function handleImportFileChange(file: any) {
  importFile.value = file.raw
}

async function handleImportUpload(_opts: UploadRequestOptions) {}

async function handleImportSubmit() {
  if (!importFile.value) {
    ElMessage.warning('请选择要导入的文件')
    return
  }
  importLoading.value = true
  try {
    await importEmployees(importFile.value)
    ElMessage.success('导入成功')
    importVisible.value = false
    importFile.value = null
    fetchList()
  } catch {
  } finally {
    importLoading.value = false
  }
}

async function handleExport() {
  try {
    const res: any = await exportEmployees(queryParams)
    const blob = new Blob([res], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = '员工数据.xlsx'
    link.click()
    window.URL.revokeObjectURL(url)
    ElMessage.success('导出成功')
  } catch {
    ElMessage.error('导出失败')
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
