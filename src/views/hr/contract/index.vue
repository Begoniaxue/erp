<template>
  <div class="page-container">
    <div class="filter-bar">
      <el-input
        v-model="searchKey"
        placeholder="搜索合同编号/员工姓名"
        clearable
        style="width: 240px"
        :prefix-icon="Search"
        @clear="fetchList"
        @keyup.enter="fetchList"
      />
      <el-select v-model="queryParams.contract_type" placeholder="合同类型" clearable style="width: 140px">
        <el-option label="固定期限" value="fixed" />
        <el-option label="无固定期限" value="unfixed" />
        <el-option label="以完成一定工作任务为期限" value="task" />
        <el-option label="实习协议" value="intern" />
      </el-select>
      <el-select v-model="queryParams.status" placeholder="合同状态" clearable style="width: 140px">
        <el-option label="生效中" :value="1" />
        <el-option label="即将到期" :value="2" />
        <el-option label="已到期" :value="3" />
        <el-option label="已终止" :value="0" />
      </el-select>
      <el-button type="primary" :icon="Search" @click="fetchList">搜索</el-button>
    </div>

    <div class="action-bar">
      <el-button type="primary" :icon="Plus" @click="openDialog()">新增合同</el-button>
    </div>

    <el-table :data="tableData" border stripe row-key="id" v-loading="loading">
      <el-table-column prop="contract_no" label="合同编号" width="160" />
      <el-table-column prop="emp_name" label="员工姓名" width="120" />
      <el-table-column prop="contract_type" label="合同类型" width="140" align="center">
        <template #default="{ row }">
          {{ getContractTypeText(row.contract_type) }}
        </template>
      </el-table-column>
      <el-table-column prop="start_date" label="开始日期" width="120" :formatter="(row) => formatDate(row.start_date)" />
      <el-table-column prop="end_date" label="结束日期" width="120" :formatter="(row) => formatDate(row.end_date)" />
      <el-table-column prop="probation_end_date" label="试用期截止" width="120" :formatter="(row) => formatDate(row.probation_end_date)" />
      <el-table-column label="合同状态" width="100" align="center">
        <template #default="{ row }">
          <el-tag :type="getStatusTagType(row.status)">
            {{ getStatusText(row.status) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="200" align="center" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" :icon="View" @click="handleView(row)">查看</el-button>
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
      :title="isEdit ? (isView ? '合同详情' : '编辑合同') : '新增合同'"
      width="640px"
      :close-on-click-modal="false"
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="120px" :disabled="isView">
        <el-form-item label="合同编号" prop="contract_no">
          <el-input v-model="form.contract_no" placeholder="请输入合同编号" />
        </el-form-item>
        <el-form-item label="员工" prop="emp_id">
          <el-select
            v-model="form.emp_id"
            placeholder="请选择员工"
            filterable
            style="width: 100%"
          >
            <el-option
              v-for="emp in employeeList"
              :key="emp.id"
              :label="emp.emp_name"
              :value="emp.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="合同类型" prop="contract_type">
          <el-select v-model="form.contract_type" placeholder="请选择合同类型" style="width: 100%">
            <el-option label="固定期限" value="fixed" />
            <el-option label="无固定期限" value="unfixed" />
            <el-option label="以完成一定工作任务为期限" value="task" />
            <el-option label="实习协议" value="intern" />
          </el-select>
        </el-form-item>
        <el-form-item label="开始日期" prop="start_date">
          <el-date-picker
            v-model="form.start_date"
            type="date"
            value-format="YYYY-MM-DD"
            placeholder="请选择开始日期"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="结束日期" prop="end_date">
          <el-date-picker
            v-model="form.end_date"
            type="date"
            value-format="YYYY-MM-DD"
            placeholder="请选择结束日期"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="试用期截止" prop="probation_end_date">
          <el-date-picker
            v-model="form.probation_end_date"
            type="date"
            value-format="YYYY-MM-DD"
            placeholder="请选择试用期截止日期"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="工作岗位" prop="position">
          <el-input v-model="form.position" placeholder="请输入工作岗位" />
        </el-form-item>
        <el-form-item label="工作地点" prop="work_location">
          <el-input v-model="form.work_location" placeholder="请输入工作地点" />
        </el-form-item>
        <el-form-item label="薪资" prop="salary">
          <el-input-number
            v-model="form.salary"
            :min="0"
            :precision="2"
            :step="500"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="合同状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio :value="1">生效中</el-radio>
            <el-radio :value="0">已终止</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" type="textarea" :rows="3" placeholder="请输入备注" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button v-if="isView" @click="dialogVisible = false">关闭</el-button>
        <template v-else>
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" :loading="submitLoading" @click="handleSubmit">确认</el-button>
        </template>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { Search, Plus, Edit, Delete, View } from '@element-plus/icons-vue'
import { formatDate, extractDate } from '@/utils/date'
import {
  getContractList,
  getContractById,
  createContract,
  updateContract,
  deleteContract,
  getEmployeeProfileList
} from '@/api/hr'

interface ContractItem {
  id: number
  contract_no: string
  emp_id: number
  emp_name: string
  contract_type: string
  start_date: string
  end_date: string
  probation_end_date: string
  position: string
  work_location: string
  salary: number
  status: number
  remark: string
}

const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)
const isView = ref(false)
const searchKey = ref('')
const currentId = ref(0)
const total = ref(0)
const tableData = ref<ContractItem[]>([])
const employeeList = ref<any[]>([])

const formRef = ref<FormInstance>()

const queryParams = reactive({
  contract_type: undefined as string | undefined,
  status: undefined as number | undefined,
  page: 1,
  pageSize: 10
})

const form = reactive({
  contract_no: '',
  emp_id: undefined as number | undefined,
  contract_type: 'fixed',
  start_date: '',
  end_date: '',
  probation_end_date: '',
  position: '',
  work_location: '',
  salary: 0,
  status: 1,
  remark: ''
})

const rules: FormRules = {
  contract_no: [{ required: true, message: '请输入合同编号', trigger: 'blur' }],
  emp_id: [{ required: true, message: '请选择员工', trigger: 'change' }],
  contract_type: [{ required: true, message: '请选择合同类型', trigger: 'change' }],
  start_date: [{ required: true, message: '请选择开始日期', trigger: 'change' }]
}

type TagType = 'primary' | 'success' | 'warning' | 'info' | 'danger'

function getContractTypeText(type: string): string {
  const map: Record<string, string> = {
    fixed: '固定期限',
    unfixed: '无固定期限',
    task: '以完成一定工作任务为期限',
    intern: '实习协议'
  }
  return map[type] || type
}

function getStatusTagType(status: number): TagType {
  const map: Record<number, TagType> = {
    1: 'success',
    2: 'warning',
    3: 'danger',
    0: 'info'
  }
  return map[status] || 'info'
}

function getStatusText(status: number): string {
  const map: Record<number, string> = {
    1: '生效中',
    2: '即将到期',
    3: '已到期',
    0: '已终止'
  }
  return map[status] || '未知'
}

async function fetchEmployeeList() {
  try {
    const res: any = await getEmployeeProfileList({ pageSize: 1000 })
    employeeList.value = res.data?.list || res.data || []
  } catch {
    employeeList.value = []
  }
}

async function fetchList() {
  loading.value = true
  try {
    const params: any = { ...queryParams }
    if (searchKey.value) params.keyword = searchKey.value
    const res: any = await getContractList(params)
    tableData.value = res.data?.list || res.data || []
    total.value = res.data?.total || tableData.value.length
  } catch {
    ElMessage.error('获取合同列表失败')
  } finally {
    loading.value = false
  }
}

async function handleView(row: ContractItem) {
  isView.value = true
  isEdit.value = true
  currentId.value = row.id
  try {
    const res: any = await getContractById(row.id)
    const data = res.data || {}
    Object.assign(form, data)
    form.start_date = extractDate(data.start_date)
    form.end_date = extractDate(data.end_date)
    form.probation_end_date = extractDate(data.probation_end_date)
    dialogVisible.value = true
  } catch {
    ElMessage.error('获取合同详情失败')
  }
}

function openDialog(row?: ContractItem) {
  isView.value = false
  isEdit.value = !!row
  if (row) {
    currentId.value = row.id
    form.contract_no = row.contract_no
    form.emp_id = row.emp_id
    form.contract_type = row.contract_type
    form.start_date = extractDate(row.start_date)
    form.end_date = extractDate(row.end_date)
    form.probation_end_date = extractDate(row.probation_end_date)
    form.position = row.position || ''
    form.work_location = row.work_location || ''
    form.salary = row.salary || 0
    form.status = row.status
    form.remark = row.remark || ''
  } else {
    currentId.value = 0
  }
  dialogVisible.value = true
}

function resetForm() {
  form.contract_no = ''
  form.emp_id = undefined
  form.contract_type = 'fixed'
  form.start_date = ''
  form.end_date = ''
  form.probation_end_date = ''
  form.position = ''
  form.work_location = ''
  form.salary = 0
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
      await updateContract(currentId.value, { ...form })
      ElMessage.success('修改成功')
    } else {
      await createContract({ ...form })
      ElMessage.success('新增成功')
    }
    dialogVisible.value = false
    fetchList()
  } catch {
  } finally {
    submitLoading.value = false
  }
}

async function handleDelete(row: ContractItem) {
  try {
    await ElMessageBox.confirm(`确认删除合同「${row.contract_no}」？`, '提示', { type: 'warning' })
    await deleteContract(row.id)
    ElMessage.success('删除成功')
    fetchList()
  } catch {
  }
}

onMounted(() => {
  fetchEmployeeList()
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
