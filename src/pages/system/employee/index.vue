<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  list,
  getById,
  create,
  update,
  remove,
  importData,
  exportData,
  getAttachments,
  deleteAttachment,
  uploadAttachment
} from '@/api/system/employee'
import { listAll as listAllDept } from '@/api/system/dept'
import type {
  EmployeeItem,
  EmployeeCreateRequest,
  EmployeeUpdateRequest,
  EmployeeAttachment,
  DeptItem
} from '@shared/types'
import { EmployeeStatusEnum, GenderEnum } from '@shared/enums'

const loading = ref(false)
const dialogVisible = ref(false)
const attachmentDialogVisible = ref(false)
const isEdit = ref(false)
const currentStep = ref(0)
const currentEmployeeId = ref(0)

const searchForm = reactive({
  keyword: '',
  deptId: '',
  status: '',
  dateRange: [] as string[]
})

const searchFields = [
  { prop: 'keyword', label: '关键词', type: 'input' as const, placeholder: '姓名/工号/手机号' },
  { prop: 'deptId', label: '部门', type: 'select' as const, placeholder: '请选择部门' },
  {
    prop: 'status',
    label: '状态',
    type: 'select' as const,
    options: [
      { label: '在职', value: EmployeeStatusEnum.ACTIVE },
      { label: '离职', value: EmployeeStatusEnum.RESIGNED }
    ]
  },
  { prop: 'dateRange', label: '入职时间', type: 'daterange' as const }
]

const tableData = ref<EmployeeItem[]>([])
const total = ref(0)
const pageNum = ref(1)
const pageSize = ref(10)
const attachments = ref<EmployeeAttachment[]>([])
const deptOptions = ref<DeptItem[]>([])
const uploadFileList = ref<any[]>([])

const columns = [
  { prop: 'id', label: 'ID', width: '80', align: 'center' as const },
  { prop: 'employeeNo', label: '工号', width: '120', align: 'center' as const },
  { prop: 'name', label: '姓名', width: '100', align: 'center' as const },
  {
    prop: 'gender',
    label: '性别',
    width: '80',
    align: 'center' as const,
    formatter: (row: EmployeeItem) => {
      const genders: Record<number, string> = {
        [GenderEnum.MALE]: '男',
        [GenderEnum.FEMALE]: '女',
        [GenderEnum.UNKNOWN]: '未知'
      }
      return genders[row.gender ?? GenderEnum.UNKNOWN]
    }
  },
  { prop: 'phone', label: '手机号', width: '130', align: 'center' as const },
  { prop: 'deptName', label: '部门', minWidth: '120', align: 'center' as const },
  { prop: 'positionName', label: '职位', minWidth: '120', align: 'center' as const },
  { prop: 'entryDate', label: '入职日期', width: '120', align: 'center' as const },
  {
    prop: 'status',
    label: '状态',
    width: '100',
    align: 'center' as const,
    slot: 'status'
  },
  {
    prop: 'action',
    label: '操作',
    width: '300',
    align: 'center' as const,
    fixed: 'right' as const,
    slot: 'action'
  }
]

const formData = reactive<EmployeeCreateRequest & { id?: number }>({
  employeeNo: '',
  name: '',
  gender: GenderEnum.UNKNOWN,
  birthday: '',
  idCard: '',
  phone: '',
  email: '',
  address: '',
  deptId: undefined,
  positionId: undefined,
  entryDate: '',
  status: EmployeeStatusEnum.ACTIVE,
  remark: ''
})

const formRef = ref()
const uploadRef = ref()

const formRules = {
  employeeNo: [{ required: true, message: '请输入工号', trigger: 'blur' }],
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  deptId: [{ required: true, message: '请选择部门', trigger: 'change' }],
  entryDate: [{ required: true, message: '请选择入职日期', trigger: 'change' }]
}

const genderOptions = [
  { label: '未知', value: GenderEnum.UNKNOWN },
  { label: '男', value: GenderEnum.MALE },
  { label: '女', value: GenderEnum.FEMALE }
]

const steps = [
  { title: '基本信息', description: '填写员工基本信息' },
  { title: '岗位信息', description: '选择部门和职位' },
  { title: '附件上传', description: '上传相关附件' }
]

const getStatusTagType = (status: number) => {
  return status === EmployeeStatusEnum.ACTIVE ? 'success' : 'info'
}

const getStatusText = (status: number) => {
  return status === EmployeeStatusEnum.ACTIVE ? '在职' : '离职'
}

const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      pageNum: pageNum.value,
      pageSize: pageSize.value,
      ...searchForm
    }
    const res = await list(params)
    tableData.value = res.list
    total.value = res.total
  } finally {
    loading.value = false
  }
}

const loadOptions = async () => {
  try {
    const depts = await listAllDept()
    deptOptions.value = depts
    searchFields.find((f) => f.prop === 'deptId')!.options = depts.map((d) => ({
      label: d.name,
      value: d.id
    }))
  } catch (error) {
    console.error('加载选项失败:', error)
  }
}

const handleSearch = () => {
  pageNum.value = 1
  fetchData()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.deptId = ''
  searchForm.status = ''
  searchForm.dateRange = []
  pageNum.value = 1
  fetchData()
}

const handlePageChange = (page: number) => {
  pageNum.value = page
  fetchData()
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  pageNum.value = 1
  fetchData()
}

const handleAdd = () => {
  isEdit.value = false
  currentStep.value = 0
  uploadFileList.value = []
  Object.assign(formData, {
    employeeNo: '',
    name: '',
    gender: GenderEnum.UNKNOWN,
    birthday: '',
    idCard: '',
    phone: '',
    email: '',
    address: '',
    deptId: undefined,
    positionId: undefined,
    entryDate: '',
    status: EmployeeStatusEnum.ACTIVE,
    remark: ''
  })
  dialogVisible.value = true
}

const handleEdit = async (row: EmployeeItem) => {
  isEdit.value = true
  currentStep.value = 0
  uploadFileList.value = []
  try {
    const data = await getById(row.id)
    Object.assign(formData, data)
    dialogVisible.value = true
  } catch (error) {
    ElMessage.error('获取员工信息失败')
  }
}

const handleDelete = async (row: EmployeeItem) => {
  try {
    await ElMessageBox.confirm(`确定要删除员工"${row.name}"吗？`, '提示', {
      type: 'warning'
    })
    await remove(row.id)
    ElMessage.success('删除成功')
    fetchData()
  } catch {
    // user cancelled
  }
}

const handleAttachment = async (row: EmployeeItem) => {
  currentEmployeeId.value = row.id
  try {
    attachments.value = await getAttachments(row.id)
    attachmentDialogVisible.value = true
  } catch (error) {
    ElMessage.error('获取附件列表失败')
  }
}

const handleDeleteAttachment = async (attachment: EmployeeAttachment) => {
  try {
    await ElMessageBox.confirm(`确定要删除附件"${attachment.name}"吗？`, '提示', {
      type: 'warning'
    })
    await deleteAttachment(attachment.id)
    ElMessage.success('删除成功')
    attachments.value = attachments.value.filter((a) => a.id !== attachment.id)
  } catch {
    // user cancelled
  }
}

const handleUploadAttachment = async (file: File) => {
  try {
    const attachment = await uploadAttachment(currentEmployeeId.value, file)
    attachments.value.push(attachment)
    ElMessage.success('上传成功')
  } catch (error) {
    ElMessage.error('上传失败')
  }
}

const handleImport = async (file: File) => {
  try {
    const res = await importData(file)
    ElMessage.success(`导入成功：成功${res.success}条，失败${res.fail}条`)
    fetchData()
  } catch (error: any) {
    ElMessage.error(error.message || '导入失败')
  }
}

const handleExport = () => {
  exportData(searchForm)
}

const handleNextStep = async () => {
  if (!formRef.value) return
  if (currentStep.value === 0) {
    await formRef.value.validateField('employeeNo')
    await formRef.value.validateField('name')
  } else if (currentStep.value === 1) {
    await formRef.value.validateField('deptId')
    await formRef.value.validateField('entryDate')
  }
  currentStep.value++
}

const handlePrevStep = () => {
  currentStep.value--
}

const handleSubmit = async () => {
  if (!formRef.value) return
  await formRef.value.validate()

  const files = uploadFileList.value.map((f) => f.raw)

  if (isEdit.value) {
    const updateData: EmployeeUpdateRequest = {
      id: formData.id!,
      employeeNo: formData.employeeNo,
      name: formData.name,
      gender: formData.gender,
      birthday: formData.birthday,
      idCard: formData.idCard,
      phone: formData.phone,
      email: formData.email,
      address: formData.address,
      deptId: formData.deptId,
      positionId: formData.positionId,
      entryDate: formData.entryDate,
      status: formData.status,
      remark: formData.remark
    }
    await update(formData.id!, updateData, files)
    ElMessage.success('更新成功')
  } else {
    await create(formData, files)
    ElMessage.success('创建成功')
  }

  dialogVisible.value = false
  fetchData()
}

const handleFileChange = (file: any, fileList: any[]) => {
  uploadFileList.value = fileList
}

onMounted(() => {
  fetchData()
  loadOptions()
})
</script>

<template>
  <div class="page-container">
    <BaseSearchForm
      :fields="searchFields"
      v-model="searchForm"
      @search="handleSearch"
      @reset="handleReset"
    />

    <div class="toolbar">
      <el-button type="primary" @click="handleAdd">
        <el-icon><Plus /></el-icon>
        新增员工
      </el-button>
      <el-upload
        class="import-upload"
        :show-file-list="false"
        accept=".xlsx,.xls"
        :before-upload="handleImport"
      >
        <el-button type="success">
          <el-icon><Upload /></el-icon>
          导入
        </el-button>
      </el-upload>
      <el-button type="warning" @click="handleExport">
        <el-icon><Download /></el-icon>
        导出
      </el-button>
    </div>

    <BaseTable
      :columns="columns"
      :data="tableData"
      :loading="loading"
      :pagination="true"
      :total="total"
      v-model:pageNum="pageNum"
      v-model:pageSize="pageSize"
      :page-sizes="[10, 20, 50, 100]"
      :show-index="true"
      @page-change="handlePageChange"
      @size-change="handleSizeChange"
    >
      <template #status="{ row }">
        <el-tag :type="getStatusTagType(row.status)" size="small">
          {{ getStatusText(row.status) }}
        </el-tag>
      </template>

      <template #action="{ row }">
        <el-button type="primary" link size="small" @click="handleEdit(row)">
          编辑
        </el-button>
        <el-button type="success" link size="small" @click="handleAttachment(row)">
          附件
        </el-button>
        <el-button type="danger" link size="small" @click="handleDelete(row)">
          删除
        </el-button>
      </template>
    </BaseTable>

    <BaseDialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑员工' : '新增员工'"
      width="700px"
      :show-confirm="false"
    >
      <el-steps :active="currentStep" finish-status="success" class="steps">
        <el-step
          v-for="(step, index) in steps"
          :key="index"
          :title="step.title"
          :description="step.description"
        />
      </el-steps>

      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="100px"
        class="form-content"
      >
        <div v-show="currentStep === 0" class="step-content">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="工号" prop="employeeNo">
                <el-input v-model="formData.employeeNo" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="姓名" prop="name">
                <el-input v-model="formData.name" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="性别">
                <el-radio-group v-model="formData.gender">
                  <el-radio
                    v-for="item in genderOptions"
                    :key="item.value"
                    :value="item.value"
                  >
                    {{ item.label }}
                  </el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="出生日期">
                <el-date-picker
                  v-model="formData.birthday"
                  type="date"
                  value-format="YYYY-MM-DD"
                  style="width: 100%"
                />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="身份证号" prop="idCard">
                <el-input v-model="formData.idCard" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="手机号" prop="phone">
                <el-input v-model="formData.phone" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="邮箱" prop="email">
                <el-input v-model="formData.email" />
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="家庭住址">
                <el-input v-model="formData.address" />
              </el-form-item>
            </el-col>
          </el-row>
        </div>

        <div v-show="currentStep === 1" class="step-content">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="部门" prop="deptId">
                <el-select v-model="formData.deptId" placeholder="请选择部门" style="width: 100%">
                  <el-option
                    v-for="item in deptOptions"
                    :key="item.id"
                    :label="item.name"
                    :value="item.id"
                  />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="入职日期" prop="entryDate">
                <el-date-picker
                  v-model="formData.entryDate"
                  type="date"
                  value-format="YYYY-MM-DD"
                  style="width: 100%"
                />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="状态">
                <el-radio-group v-model="formData.status">
                  <el-radio :value="EmployeeStatusEnum.ACTIVE">在职</el-radio>
                  <el-radio :value="EmployeeStatusEnum.RESIGNED">离职</el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="备注">
                <el-input v-model="formData.remark" type="textarea" :rows="3" />
              </el-form-item>
            </el-col>
          </el-row>
        </div>

        <div v-show="currentStep === 2" class="step-content">
          <el-upload
            ref="uploadRef"
            v-model:file-list="uploadFileList"
            multiple
            :auto-upload="false"
            :on-change="handleFileChange"
          >
            <el-button type="primary">
              <el-icon><Upload /></el-icon>
              选择文件
            </el-button>
            <template #tip>
              <div class="el-upload__tip">
                支持上传多个文件，将在提交时一起保存
              </div>
            </template>
          </el-upload>
        </div>
      </el-form>

      <div class="dialog-footer">
        <el-button v-if="currentStep > 0" @click="handlePrevStep">上一步</el-button>
        <el-button v-if="currentStep < 2" type="primary" @click="handleNextStep">
          下一步
        </el-button>
        <el-button v-if="currentStep === 2" type="primary" @click="handleSubmit">
          提交
        </el-button>
        <el-button @click="dialogVisible = false">取消</el-button>
      </div>
    </BaseDialog>

    <BaseDialog
      v-model="attachmentDialogVisible"
      title="附件管理"
      width="600px"
      :show-confirm="false"
    >
      <el-upload
        :show-file-list="false"
        :before-upload="handleUploadAttachment"
        style="margin-bottom: 16px"
      >
        <el-button type="primary">
          <el-icon><Upload /></el-icon>
          上传附件
        </el-button>
      </el-upload>

      <el-table :data="attachments" border>
        <el-table-column prop="name" label="文件名" min-width="200" />
        <el-table-column
          prop="size"
          label="大小"
          width="100"
          align="center"
          :formatter="(row) => (row.size ? (row.size / 1024).toFixed(2) + ' KB' : '-')"
        />
        <el-table-column prop="createTime" label="上传时间" width="180" align="center" />
        <el-table-column label="操作" width="100" align="center">
          <template #default="{ row }">
            <el-button
              type="primary"
              link
              size="small"
              @click="window.open(row.url)"
            >
              下载
            </el-button>
            <el-button
              type="danger"
              link
              size="small"
              @click="handleDeleteAttachment(row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-empty v-if="attachments.length === 0" description="暂无附件" />
    </BaseDialog>
  </div>
</template>

<style lang="scss" scoped>
.page-container {
  .toolbar {
    display: flex;
    gap: 12px;
    margin-bottom: 16px;
  }

  .steps {
    margin-bottom: 24px;
  }

  .form-content {
    min-height: 300px;
  }

  .step-content {
    padding: 16px 0;
  }

  .dialog-footer {
    display: flex;
    justify-content: flex-end;
    gap: 12px;
    padding-top: 16px;
    border-top: 1px solid #eee;
  }
}
</style>
