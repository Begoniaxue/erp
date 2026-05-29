<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { list, getById, create, update, remove, updateStatus, resetUserPassword, listAll } from '@/api/system/user'
import { listAll as listAllDept } from '@/api/system/dept'
import { listAll as listAllRole } from '@/api/system/role'
import type { UserItem, UserCreateRequest, UserUpdateRequest, DeptItem, RoleItem } from '@shared/types'
import { StatusEnum, GenderEnum } from '@shared/enums'

const loading = ref(false)
const dialogVisible = ref(false)
const passwordDialogVisible = ref(false)
const isEdit = ref(false)

const searchForm = reactive({
  username: '',
  status: '',
  deptId: '',
  dateRange: [] as string[]
})

const searchFields = [
  { prop: 'username', label: '用户名', type: 'input' as const, placeholder: '请输入用户名' },
  {
    prop: 'status',
    label: '状态',
    type: 'select' as const,
    options: [
      { label: '启用', value: StatusEnum.ENABLED },
      { label: '禁用', value: StatusEnum.DISABLED }
    ]
  },
  { prop: 'deptId', label: '部门', type: 'select' as const, placeholder: '请选择部门' },
  { prop: 'dateRange', label: '创建时间', type: 'daterange' as const }
]

const tableData = ref<UserItem[]>([])
const total = ref(0)
const pageNum = ref(1)
const pageSize = ref(10)

const deptOptions = ref<DeptItem[]>([])
const roleOptions = ref<RoleItem[]>([])

const columns = [
  { prop: 'id', label: 'ID', width: '80', align: 'center' as const },
  {
    prop: 'avatar',
    label: '头像',
    width: '80',
    align: 'center' as const,
    slot: 'avatar'
  },
  { prop: 'username', label: '用户名', minWidth: '120', align: 'center' as const },
  { prop: 'nickname', label: '昵称', minWidth: '120', align: 'center' as const },
  { prop: 'email', label: '邮箱', minWidth: '180', align: 'center' as const },
  { prop: 'phone', label: '手机号', minWidth: '120', align: 'center' as const },
  {
    prop: 'status',
    label: '状态',
    width: '100',
    align: 'center' as const,
    slot: 'status'
  },
  { prop: 'deptName', label: '部门', minWidth: '120', align: 'center' as const },
  { prop: 'createTime', label: '创建时间', width: '180', align: 'center' as const, sortable: 'custom' as const },
  {
    prop: 'action',
    label: '操作',
    width: '280',
    align: 'center' as const,
    fixed: 'right' as const,
    slot: 'action'
  }
]

const formData = reactive<UserCreateRequest & { id?: number }>({
  username: '',
  password: '',
  nickname: '',
  email: '',
  phone: '',
  gender: GenderEnum.UNKNOWN,
  deptId: undefined,
  roleIds: [],
  status: StatusEnum.ENABLED
})

const formRef = ref()
const passwordFormRef = ref()
const passwordForm = reactive({
  id: 0,
  password: '',
  confirmPassword: ''
})

const formRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '用户名长度在 3 到 20 个字符', trigger: 'blur' }
  ],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
  nickname: [{ required: true, message: '请输入昵称', trigger: 'blur' }],
  email: [
    { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }
  ],
  phone: [
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号码', trigger: 'blur' }
  ],
  roleIds: [{ required: true, message: '请选择角色', trigger: 'change' }]
}

const passwordRules = {
  password: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于6位', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认新密码', trigger: 'blur' },
    {
      validator: (_rule: any, value: string, callback: any) => {
        if (value !== passwordForm.password) {
          callback(new Error('两次输入的密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
}

const genderOptions = [
  { label: '未知', value: GenderEnum.UNKNOWN },
  { label: '男', value: GenderEnum.MALE },
  { label: '女', value: GenderEnum.FEMALE }
]

const getStatusTagType = (status: number) => {
  return status === StatusEnum.ENABLED ? 'success' : 'danger'
}

const getStatusText = (status: number) => {
  return status === StatusEnum.ENABLED ? '启用' : '禁用'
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
    const [depts, roles] = await Promise.all([listAllDept(), listAllRole()])
    deptOptions.value = depts
    roleOptions.value = roles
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
  searchForm.username = ''
  searchForm.status = ''
  searchForm.deptId = ''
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

const handleSortChange = (data: { prop: string; order: string | null }) => {
  console.log('Sort change:', data)
  fetchData()
}

const handleAdd = () => {
  isEdit.value = false
  Object.assign(formData, {
    username: '',
    password: '',
    nickname: '',
    email: '',
    phone: '',
    gender: GenderEnum.UNKNOWN,
    deptId: undefined,
    roleIds: [],
    status: StatusEnum.ENABLED
  })
  dialogVisible.value = true
}

const handleEdit = async (row: UserItem) => {
  isEdit.value = true
  try {
    const data = await getById(row.id)
    Object.assign(formData, data)
    formData.password = ''
    dialogVisible.value = true
  } catch (error) {
    ElMessage.error('获取用户信息失败')
  }
}

const handleDelete = async (row: UserItem) => {
  try {
    await ElMessageBox.confirm(`确定要删除用户"${row.username}"吗？`, '提示', {
      type: 'warning'
    })
    await remove(row.id)
    ElMessage.success('删除成功')
    fetchData()
  } catch {
    // user cancelled
  }
}

const handleStatusChange = async (row: UserItem, status: number) => {
  try {
    await updateStatus(row.id, status)
    ElMessage.success('状态更新成功')
    row.status = status
  } catch (error) {
    ElMessage.error('状态更新失败')
    fetchData()
  }
}

const handleResetPassword = (row: UserItem) => {
  passwordForm.id = row.id
  passwordForm.password = ''
  passwordForm.confirmPassword = ''
  passwordDialogVisible.value = true
}

const handlePasswordConfirm = async () => {
  if (!passwordFormRef.value) return
  await passwordFormRef.value.validate()
  await resetUserPassword(passwordForm.id, passwordForm.password)
  ElMessage.success('密码重置成功')
  passwordDialogVisible.value = false
}

const handleSubmit = async () => {
  if (!formRef.value) return
  await formRef.value.validate()

  if (isEdit.value) {
    const updateData: UserUpdateRequest = {
      id: formData.id!,
      nickname: formData.nickname,
      email: formData.email,
      phone: formData.phone,
      gender: formData.gender,
      deptId: formData.deptId,
      roleIds: formData.roleIds,
      status: formData.status
    }
    await update(formData.id!, updateData)
    ElMessage.success('更新成功')
  } else {
    await create(formData)
    ElMessage.success('创建成功')
  }

  dialogVisible.value = false
  fetchData()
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
        新增用户
      </el-button>
      <el-button type="success">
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
      @sort-change="handleSortChange"
    >
      <template #avatar="{ row }">
        <el-avatar :size="36" :src="row.avatar || 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png'" />
      </template>

      <template #status="{ row }">
        <el-tag :type="getStatusTagType(row.status)" size="small">
          {{ getStatusText(row.status) }}
        </el-tag>
      </template>

      <template #action="{ row }">
        <el-button type="primary" link size="small" @click="handleEdit(row)">
          编辑
        </el-button>
        <el-button type="success" link size="small" @click="handleResetPassword(row)">
          重置密码
        </el-button>
        <el-switch
          :model-value="row.status === StatusEnum.ENABLED"
          size="small"
          @change="(val) => handleStatusChange(row, val ? StatusEnum.ENABLED : StatusEnum.DISABLED)"
        />
        <el-button type="danger" link size="small" @click="handleDelete(row)">
          删除
        </el-button>
      </template>
    </BaseTable>

    <BaseDialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑用户' : '新增用户'"
      width="600px"
      @confirm="handleSubmit"
    >
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="用户名" prop="username">
              <el-input v-model="formData.username" :disabled="isEdit" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item v-if="!isEdit" label="密码" prop="password">
              <el-input v-model="formData.password" type="password" show-password />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="昵称" prop="nickname">
              <el-input v-model="formData.nickname" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="邮箱" prop="email">
              <el-input v-model="formData.email" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="手机号" prop="phone">
              <el-input v-model="formData.phone" />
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
            <el-form-item label="部门">
              <el-select v-model="formData.deptId" placeholder="请选择部门" clearable>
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
            <el-form-item label="状态">
              <el-radio-group v-model="formData.status">
                <el-radio :value="StatusEnum.ENABLED">启用</el-radio>
                <el-radio :value="StatusEnum.DISABLED">禁用</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="角色" prop="roleIds">
              <el-select v-model="formData.roleIds" multiple placeholder="请选择角色">
                <el-option
                  v-for="item in roleOptions"
                  :key="item.id"
                  :label="item.name"
                  :value="item.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </BaseDialog>

    <BaseDialog
      v-model="passwordDialogVisible"
      title="重置密码"
      width="400px"
      @confirm="handlePasswordConfirm"
    >
      <el-form ref="passwordFormRef" :model="passwordForm" :rules="passwordRules" label-width="100px">
        <el-form-item label="新密码" prop="password">
          <el-input v-model="passwordForm.password" type="password" show-password />
        </el-form-item>
        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input v-model="passwordForm.confirmPassword" type="password" show-password />
        </el-form-item>
      </el-form>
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
}
</style>
