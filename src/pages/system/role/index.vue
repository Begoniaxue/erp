<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { list, getById, create, update, remove, listAll, getMenuIdsByRoleId } from '@/api/system/role'
import { list as listMenus } from '@/api/system/menu'
import type { RoleItem, RoleCreateRequest, RoleUpdateRequest, MenuTreeItem } from '@shared/types'
import { StatusEnum } from '@shared/enums'

const loading = ref(false)
const dialogVisible = ref(false)
const permissionDialogVisible = ref(false)
const isEdit = ref(false)

const searchForm = reactive({
  name: '',
  code: '',
  status: ''
})

const searchFields = [
  { prop: 'name', label: '角色名称', type: 'input' as const, placeholder: '请输入角色名称' },
  { prop: 'code', label: '角色编码', type: 'input' as const, placeholder: '请输入角色编码' },
  {
    prop: 'status',
    label: '状态',
    type: 'select' as const,
    options: [
      { label: '启用', value: StatusEnum.ENABLED },
      { label: '禁用', value: StatusEnum.DISABLED }
    ]
  }
]

const tableData = ref<RoleItem[]>([])
const total = ref(0)
const pageNum = ref(1)
const pageSize = ref(10)

const menuTree = ref<MenuTreeItem[]>([])
const checkedMenuKeys = ref<number[]>([])

const columns = [
  { prop: 'id', label: 'ID', width: '80', align: 'center' as const },
  { prop: 'name', label: '角色名称', minWidth: '150', align: 'center' as const },
  { prop: 'code', label: '角色编码', minWidth: '150', align: 'center' as const },
  { prop: 'description', label: '描述', minWidth: '200', align: 'center' as const },
  {
    prop: 'status',
    label: '状态',
    width: '100',
    align: 'center' as const,
    slot: 'status'
  },
  { prop: 'createTime', label: '创建时间', width: '180', align: 'center' as const },
  {
    prop: 'action',
    label: '操作',
    width: '250',
    align: 'center' as const,
    fixed: 'right' as const,
    slot: 'action'
  }
]

const formData = reactive<RoleCreateRequest & { id?: number }>({
  name: '',
  code: '',
  description: '',
  status: StatusEnum.ENABLED,
  dataScope: 1,
  menuIds: [],
  deptIds: []
})

const formRef = ref()

const formRules = {
  name: [{ required: true, message: '请输入角色名称', trigger: 'blur' }],
  code: [{ required: true, message: '请输入角色编码', trigger: 'blur' }]
}

const currentRoleId = ref(0)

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

const loadMenuTree = async () => {
  try {
    menuTree.value = await listMenus()
  } catch (error) {
    console.error('加载菜单树失败:', error)
  }
}

const handleSearch = () => {
  pageNum.value = 1
  fetchData()
}

const handleReset = () => {
  searchForm.name = ''
  searchForm.code = ''
  searchForm.status = ''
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
  Object.assign(formData, {
    name: '',
    code: '',
    description: '',
    status: StatusEnum.ENABLED,
    dataScope: 1,
    menuIds: [],
    deptIds: []
  })
  dialogVisible.value = true
}

const handleEdit = async (row: RoleItem) => {
  isEdit.value = true
  try {
    const data = await getById(row.id)
    Object.assign(formData, data)
    dialogVisible.value = true
  } catch (error) {
    ElMessage.error('获取角色信息失败')
  }
}

const handleDelete = async (row: RoleItem) => {
  try {
    await ElMessageBox.confirm(`确定要删除角色"${row.name}"吗？`, '提示', {
      type: 'warning'
    })
    await remove(row.id)
    ElMessage.success('删除成功')
    fetchData()
  } catch {
    // user cancelled
  }
}

const handlePermission = async (row: RoleItem) => {
  currentRoleId.value = row.id
  try {
    const menuIds = await getMenuIdsByRoleId(row.id)
    checkedMenuKeys.value = menuIds
    permissionDialogVisible.value = true
  } catch (error) {
    ElMessage.error('获取权限信息失败')
  }
}

const handlePermissionConfirm = async () => {
  try {
    await update(currentRoleId.value, {
      id: currentRoleId.value,
      menuIds: checkedMenuKeys.value
    })
    ElMessage.success('权限分配成功')
    permissionDialogVisible.value = false
  } catch (error) {
    ElMessage.error('权限分配失败')
  }
}

const handleSubmit = async () => {
  if (!formRef.value) return
  await formRef.value.validate()

  if (isEdit.value) {
    const updateData: RoleUpdateRequest = {
      id: formData.id!,
      name: formData.name,
      code: formData.code,
      description: formData.description,
      status: formData.status,
      dataScope: formData.dataScope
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
  loadMenuTree()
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
        新增角色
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
        <el-button type="success" link size="small" @click="handlePermission(row)">
          权限分配
        </el-button>
        <el-button type="danger" link size="small" @click="handleDelete(row)">
          删除
        </el-button>
      </template>
    </BaseTable>

    <BaseDialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑角色' : '新增角色'"
      width="600px"
      @confirm="handleSubmit"
    >
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="角色名称" prop="name">
              <el-input v-model="formData.name" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="角色编码" prop="code">
              <el-input v-model="formData.code" :disabled="isEdit" />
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
            <el-form-item label="描述">
              <el-input v-model="formData.description" type="textarea" :rows="3" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </BaseDialog>

    <BaseDialog
      v-model="permissionDialogVisible"
      title="权限分配"
      width="600px"
      @confirm="handlePermissionConfirm"
    >
      <el-tabs v-model="activeTab">
        <el-tab-pane label="菜单权限" name="menu">
          <el-tree
            ref="menuTreeRef"
            :data="menuTree"
            show-checkbox
            node-key="id"
            :default-checked-keys="checkedMenuKeys"
            :props="{ label: 'name', children: 'children' }"
            @check="(nodes, info) => { checkedMenuKeys.value = info.checkedKeys }"
          />
        </el-tab-pane>
        <el-tab-pane label="数据权限" name="data">
          <el-radio-group v-model="formData.dataScope">
            <el-radio :value="1">全部数据权限</el-radio>
            <el-radio :value="2">自定数据权限</el-radio>
            <el-radio :value="3">本部门数据权限</el-radio>
            <el-radio :value="4">本部门及以下数据权限</el-radio>
            <el-radio :value="5">仅本人数据权限</el-radio>
          </el-radio-group>
        </el-tab-pane>
      </el-tabs>
    </BaseDialog>
  </div>
</template>

<script lang="ts">
const activeTab = ref('menu')
const menuTreeRef = ref()
</script>

<style lang="scss" scoped>
.page-container {
  .toolbar {
    display: flex;
    gap: 12px;
    margin-bottom: 16px;
  }
}
</style>
