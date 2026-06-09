<template>
  <div class="page-container">
    <div class="filter-bar">
      <el-input
        v-model="queryParams.keyword"
        placeholder="搜索工号/姓名/手机号"
        clearable
        style="width: 240px"
        :prefix-icon="Search"
        @clear="fetchList"
        @keyup.enter="handleSearch"
      />
      <el-select v-model="queryParams.dept_id" placeholder="选择部门" clearable style="width: 160px">
        <el-option
          v-for="dept in deptList"
          :key="dept.id"
          :label="dept.dept_name"
          :value="dept.id"
        />
      </el-select>
      <el-select v-model="queryParams.position_id" placeholder="选择岗位" clearable style="width: 160px">
        <el-option
          v-for="pos in positionList"
          :key="pos.id"
          :label="pos.position_name"
          :value="pos.id"
        />
      </el-select>
      <el-select v-model="queryParams.status" placeholder="员工状态" clearable style="width: 120px">
        <el-option label="在职" :value="1" />
        <el-option label="试用" :value="2" />
        <el-option label="离职" :value="0" />
      </el-select>
      <el-button type="primary" :icon="Search" @click="handleSearch">搜索</el-button>
      <el-button @click="handleReset">重置</el-button>
    </div>

    <div class="action-bar">
      <el-button type="primary" :icon="Plus" @click="openDialog()">新增员工</el-button>
    </div>

    <el-table :data="tableData" border stripe row-key="id" v-loading="loading">
      <el-table-column prop="emp_no" label="工号" width="100" />
      <el-table-column prop="emp_name" label="姓名" width="100" />
      <el-table-column prop="gender" label="性别" width="70" align="center">
        <template #default="{ row }">
          {{ row.gender === 1 ? '男' : row.gender === 0 ? '女' : '-' }}
        </template>
      </el-table-column>
      <el-table-column prop="phone" label="手机号" width="130" />
      <el-table-column prop="dept_name" label="部门" min-width="120" />
      <el-table-column prop="position_name" label="岗位" min-width="120" />
      <el-table-column prop="level_name" label="职级" width="100" />
      <el-table-column prop="hire_date" label="入职日期" width="120" :formatter="(row) => formatDate(row.hire_date)" />
      <el-table-column label="状态" width="100" align="center">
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
      :title="isEdit ? (isView ? '员工详情' : '编辑员工') : '新增员工'"
      width="720px"
      :close-on-click-modal="false"
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px" :disabled="isView">
        <el-tabs v-model="activeTab">
          <el-tab-pane label="基本信息" name="basic">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="工号" prop="emp_no">
                  <el-input v-model="form.emp_no" placeholder="请输入工号" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="姓名" prop="emp_name">
                  <el-input v-model="form.emp_name" placeholder="请输入姓名" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="性别" prop="gender">
                  <el-radio-group v-model="form.gender">
                    <el-radio :value="1">男</el-radio>
                    <el-radio :value="0">女</el-radio>
                  </el-radio-group>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="出生日期" prop="birthday">
                  <el-date-picker
                    v-model="form.birthday"
                    type="date"
                    value-format="YYYY-MM-DD"
                    placeholder="请选择出生日期"
                    style="width: 100%"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="手机号" prop="phone">
                  <el-input v-model="form.phone" placeholder="请输入手机号" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="邮箱" prop="email">
                  <el-input v-model="form.email" placeholder="请输入邮箱" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="身份证号" prop="id_card">
                  <el-input v-model="form.id_card" placeholder="请输入身份证号" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="民族" prop="ethnicity">
                  <el-input v-model="form.ethnicity" placeholder="请输入民族" />
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="户籍地址" prop="home_address">
                  <el-input v-model="form.home_address" placeholder="请输入户籍地址" />
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="现居地址" prop="current_address">
                  <el-input v-model="form.current_address" placeholder="请输入现居地址" />
                </el-form-item>
              </el-col>
            </el-row>
          </el-tab-pane>

          <el-tab-pane label="岗位信息" name="position">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="部门" prop="dept_id">
                  <el-select v-model="form.dept_id" placeholder="请选择部门" style="width: 100%">
                    <el-option
                      v-for="dept in deptList"
                      :key="dept.id"
                      :label="dept.dept_name"
                      :value="dept.id"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="岗位" prop="position_id">
                  <el-select v-model="form.position_id" placeholder="请选择岗位" style="width: 100%">
                    <el-option
                      v-for="pos in positionList"
                      :key="pos.id"
                      :label="pos.position_name"
                      :value="pos.id"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="职级" prop="level_id">
                  <el-select v-model="form.level_id" placeholder="请选择职级" style="width: 100%">
                    <el-option
                      v-for="lv in levelList"
                      :key="lv.id"
                      :label="lv.level_name"
                      :value="lv.id"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="入职日期" prop="hire_date">
                  <el-date-picker
                    v-model="form.hire_date"
                    type="date"
                    value-format="YYYY-MM-DD"
                    placeholder="请选择入职日期"
                    style="width: 100%"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="转正日期" prop="regular_date">
                  <el-date-picker
                    v-model="form.regular_date"
                    type="date"
                    value-format="YYYY-MM-DD"
                    placeholder="请选择转正日期"
                    style="width: 100%"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="员工状态" prop="status">
                  <el-radio-group v-model="form.status">
                    <el-radio :value="1">在职</el-radio>
                    <el-radio :value="2">试用</el-radio>
                    <el-radio :value="0">离职</el-radio>
                  </el-radio-group>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="直属上级" prop="supervisor_id">
                  <el-select v-model="form.supervisor_id" placeholder="请选择直属上级" clearable style="width: 100%">
                    <el-option
                      v-for="emp in employeeList"
                      :key="emp.id"
                      :label="emp.emp_name"
                      :value="emp.id"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
          </el-tab-pane>

          <el-tab-pane label="教育经历" name="education">
            <el-form-item label="最高学历" prop="education">
              <el-select v-model="form.education" placeholder="请选择最高学历" style="width: 100%">
                <el-option label="博士" value="博士" />
                <el-option label="硕士" value="硕士" />
                <el-option label="本科" value="本科" />
                <el-option label="大专" value="大专" />
                <el-option label="高中" value="高中" />
                <el-option label="其他" value="其他" />
              </el-select>
            </el-form-item>
            <el-form-item label="毕业院校" prop="school">
              <el-input v-model="form.school" placeholder="请输入毕业院校" />
            </el-form-item>
            <el-form-item label="专业" prop="major">
              <el-input v-model="form.major" placeholder="请输入专业" />
            </el-form-item>
            <el-form-item label="毕业时间" prop="graduation_date">
              <el-date-picker
                v-model="form.graduation_date"
                type="date"
                value-format="YYYY-MM-DD"
                placeholder="请选择毕业时间"
                style="width: 100%"
              />
            </el-form-item>
          </el-tab-pane>

          <el-tab-pane label="紧急联系" name="emergency">
            <el-form-item label="紧急联系人" prop="emergency_contact">
              <el-input v-model="form.emergency_contact" placeholder="请输入紧急联系人姓名" />
            </el-form-item>
            <el-form-item label="紧急联系电话" prop="emergency_phone">
              <el-input v-model="form.emergency_phone" placeholder="请输入紧急联系电话" />
            </el-form-item>
            <el-form-item label="与本人关系" prop="emergency_relation">
              <el-input v-model="form.emergency_relation" placeholder="请输入与本人关系" />
            </el-form-item>
            <el-form-item label="备注" prop="remark">
              <el-input v-model="form.remark" type="textarea" :rows="3" placeholder="请输入备注" />
            </el-form-item>
          </el-tab-pane>
        </el-tabs>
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
  getEmployeeProfileList,
  getEmployeeProfileById,
  createEmployeeProfile,
  updateEmployeeProfile,
  deleteEmployeeProfile,
  getPositionList,
  getPositionLevelList
} from '@/api/hr'
import { getDeptTree } from '@/api/dept'

interface EmployeeProfileItem {
  id: number
  emp_no: string
  emp_name: string
  gender: number
  phone: string
  email: string
  dept_id: number
  dept_name: string
  position_id: number
  position_name: string
  level_id: number
  level_name: string
  hire_date: string
  status: number
}

const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)
const isView = ref(false)
const activeTab = ref('basic')
const currentId = ref(0)
const total = ref(0)
const tableData = ref<EmployeeProfileItem[]>([])
const deptList = ref<any[]>([])
const positionList = ref<any[]>([])
const levelList = ref<any[]>([])
const employeeList = ref<any[]>([])

const formRef = ref<FormInstance>()

const queryParams = reactive({
  keyword: '',
  dept_id: undefined as number | undefined,
  position_id: undefined as number | undefined,
  status: undefined as number | undefined,
  page: 1,
  pageSize: 10
})

const form = reactive({
  emp_no: '',
  emp_name: '',
  gender: 1,
  birthday: '',
  phone: '',
  email: '',
  id_card: '',
  ethnicity: '',
  home_address: '',
  current_address: '',
  dept_id: undefined as number | undefined,
  position_id: undefined as number | undefined,
  level_id: undefined as number | undefined,
  hire_date: '',
  regular_date: '',
  status: 1,
  supervisor_id: undefined as number | undefined,
  education: '',
  school: '',
  major: '',
  graduation_date: '',
  emergency_contact: '',
  emergency_phone: '',
  emergency_relation: '',
  remark: ''
})

const rules: FormRules = {
  emp_no: [{ required: true, message: '请输入工号', trigger: 'blur' }],
  emp_name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  gender: [{ required: true, message: '请选择性别', trigger: 'change' }],
  phone: [{ required: true, message: '请输入手机号', trigger: 'blur' }],
  dept_id: [{ required: true, message: '请选择部门', trigger: 'change' }],
  position_id: [{ required: true, message: '请选择岗位', trigger: 'change' }],
  hire_date: [{ required: true, message: '请选择入职日期', trigger: 'change' }]
}

type TagType = 'primary' | 'success' | 'warning' | 'info' | 'danger'

function getStatusTagType(status: number): TagType {
  const map: Record<number, TagType> = {
    1: 'success',
    2: 'warning',
    0: 'info'
  }
  return map[status] || 'info'
}

function getStatusText(status: number): string {
  const map: Record<number, string> = {
    1: '在职',
    2: '试用',
    0: '离职'
  }
  return map[status] || '未知'
}

async function fetchDeptList() {
  try {
    const res: any = await getDeptTree()
    deptList.value = res.data || []
  } catch {
    ElMessage.error('获取部门列表失败')
  }
}

async function fetchPositionList() {
  try {
    const res: any = await getPositionList()
    positionList.value = res.data?.list || res.data || []
  } catch {
    ElMessage.error('获取岗位列表失败')
  }
}

async function fetchLevelList() {
  try {
    const res: any = await getPositionLevelList()
    levelList.value = res.data?.list || res.data || []
  } catch {
    ElMessage.error('获取职级列表失败')
  }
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
    const res: any = await getEmployeeProfileList(queryParams)
    tableData.value = res.data?.list || res.data || []
    total.value = res.data?.total || tableData.value.length
  } catch {
    ElMessage.error('获取员工档案列表失败')
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  queryParams.page = 1
  fetchList()
}

function handleReset() {
  queryParams.keyword = ''
  queryParams.dept_id = undefined
  queryParams.position_id = undefined
  queryParams.status = undefined
  queryParams.page = 1
  fetchList()
}

async function handleView(row: EmployeeProfileItem) {
  isView.value = true
  isEdit.value = true
  currentId.value = row.id
  try {
    const res: any = await getEmployeeProfileById(row.id)
    const data = res.data || {}
    Object.assign(form, data)
    form.birthday = extractDate(data.birthday || data.birth_date)
    form.hire_date = extractDate(data.hire_date)
    form.regular_date = extractDate(data.regular_date)
    form.graduation_date = extractDate(data.graduation_date)
    dialogVisible.value = true
  } catch {
    ElMessage.error('获取员工详情失败')
  }
}

function openDialog(row?: EmployeeProfileItem) {
  isView.value = false
  isEdit.value = !!row
  activeTab.value = 'basic'
  if (row) {
    currentId.value = row.id
    Object.assign(form, row)
    form.birthday = extractDate(row.birthday || row.birth_date)
    form.hire_date = extractDate(row.hire_date)
    form.regular_date = extractDate(row.regular_date)
    form.graduation_date = extractDate(row.graduation_date)
  } else {
    currentId.value = 0
  }
  dialogVisible.value = true
}

function resetForm() {
  form.emp_no = ''
  form.emp_name = ''
  form.gender = 1
  form.birthday = ''
  form.phone = ''
  form.email = ''
  form.id_card = ''
  form.ethnicity = ''
  form.home_address = ''
  form.current_address = ''
  form.dept_id = undefined
  form.position_id = undefined
  form.level_id = undefined
  form.hire_date = ''
  form.regular_date = ''
  form.status = 1
  form.supervisor_id = undefined
  form.education = ''
  form.school = ''
  form.major = ''
  form.graduation_date = ''
  form.emergency_contact = ''
  form.emergency_phone = ''
  form.emergency_relation = ''
  form.remark = ''
  formRef.value?.resetFields()
}

async function handleSubmit() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  submitLoading.value = true
  try {
    if (isEdit.value) {
      await updateEmployeeProfile(currentId.value, { ...form })
      ElMessage.success('修改成功')
    } else {
      await createEmployeeProfile({ ...form })
      ElMessage.success('新增成功')
    }
    dialogVisible.value = false
    fetchList()
  } catch {
  } finally {
    submitLoading.value = false
  }
}

async function handleDelete(row: EmployeeProfileItem) {
  try {
    await ElMessageBox.confirm(`确认删除员工「${row.emp_name}」？`, '提示', { type: 'warning' })
    await deleteEmployeeProfile(row.id)
    ElMessage.success('删除成功')
    fetchList()
  } catch {
  }
}

onMounted(() => {
  fetchDeptList()
  fetchPositionList()
  fetchLevelList()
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
