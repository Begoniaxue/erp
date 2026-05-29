<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { list, getById, create, update, remove } from '@/api/system/menu'
import type { MenuItem, MenuTreeItem } from '@shared/types'
import { StatusEnum, MenuTypeEnum } from '@shared/enums'

const loading = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)

const tableData = ref<MenuTreeItem[]>([])

const columns = [
  { prop: 'name', label: '菜单名称', minWidth: '200', align: 'left' as const },
  { prop: 'icon', label: '图标', width: '100', align: 'center' as const, slot: 'icon' },
  { prop: 'type', label: '类型', width: '100', align: 'center' as const, slot: 'type' },
  { prop: 'path', label: '路由地址', minWidth: '180', align: 'center' as const },
  { prop: 'component', label: '组件路径', minWidth: '200', align: 'center' as const },
  { prop: 'perms', label: '权限标识', minWidth: '150', align: 'center' as const },
  { prop: 'sort', label: '排序', width: '80', align: 'center' as const },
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
    width: '200',
    align: 'center' as const,
    fixed: 'right' as const,
    slot: 'action'
  }
]

const formData = reactive<MenuItem>({
  id: 0,
  parentId: 0,
  name: '',
  type: MenuTypeEnum.MENU,
  path: '',
  component: '',
  perms: '',
  icon: '',
  sort: 0,
  status: StatusEnum.ENABLED,
  visible: 1,
  redirect: '',
  alwaysShow: 0,
  keepAlive: 1
})

const formRef = ref()

const formRules = {
  name: [{ required: true, message: '请输入菜单名称', trigger: 'blur' }],
  sort: [{ required: true, message: '请输入排序', trigger: 'blur' }]
}

const menuTypeOptions = [
  { label: '目录', value: MenuTypeEnum.DIRECTORY },
  { label: '菜单', value: MenuTypeEnum.MENU },
  { label: '按钮', value: MenuTypeEnum.BUTTON }
]

const getStatusTagType = (status: number) => {
  return status === StatusEnum.ENABLED ? 'success' : 'danger'
}

const getStatusText = (status: number) => {
  return status === StatusEnum.ENABLED ? '启用' : '禁用'
}

const getTypeTagType = (type: number) => {
  const types: Record<number, string> = {
    [MenuTypeEnum.DIRECTORY]: 'primary',
    [MenuTypeEnum.MENU]: 'success',
    [MenuTypeEnum.BUTTON]: 'warning'
  }
  return types[type] || 'info'
}

const getTypeText = (type: number) => {
  const types: Record<number, string> = {
    [MenuTypeEnum.DIRECTORY]: '目录',
    [MenuTypeEnum.MENU]: '菜单',
    [MenuTypeEnum.BUTTON]: '按钮'
  }
  return types[type] || '未知'
}

const fetchData = async () => {
  loading.value = true
  try {
    tableData.value = await list()
  } finally {
    loading.value = false
  }
}

const handleAdd = (parentId = 0) => {
  isEdit.value = false
  Object.assign(formData, {
    id: 0,
    parentId,
    name: '',
    type: MenuTypeEnum.MENU,
    path: '',
    component: '',
    perms: '',
    icon: '',
    sort: 0,
    status: StatusEnum.ENABLED,
    visible: 1,
    redirect: '',
    alwaysShow: 0,
    keepAlive: 1
  })
  dialogVisible.value = true
}

const handleAddChild = (row: MenuItem) => {
  handleAdd(row.id)
}

const handleEdit = async (row: MenuItem) => {
  isEdit.value = true
  try {
    const data = await getById(row.id)
    Object.assign(formData, data)
    dialogVisible.value = true
  } catch (error) {
    ElMessage.error('获取菜单信息失败')
  }
}

const handleDelete = async (row: MenuItem) => {
  try {
    await ElMessageBox.confirm(`确定要删除菜单"${row.name}"吗？`, '提示', {
      type: 'warning'
    })
    await remove(row.id)
    ElMessage.success('删除成功')
    fetchData()
  } catch {
    // user cancelled
  }
}

const handleSubmit = async () => {
  if (!formRef.value) return
  await formRef.value.validate()

  if (isEdit.value) {
    await update(formData.id, formData)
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
})
</script>

<template>
  <div class="page-container">
    <div class="toolbar">
      <el-button type="primary" @click="handleAdd()">
        <el-icon><Plus /></el-icon>
        新增菜单
      </el-button>
    </div>

    <BaseTable
      :columns="columns"
      :data="tableData"
      :loading="loading"
      :show-index="false"
      row-key="id"
      :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
    >
      <template #icon="{ row }">
        <el-icon v-if="row.icon">
          <component :is="row.icon" />
        </el-icon>
        <span v-else>-</span>
      </template>

      <template #type="{ row }">
        <el-tag :type="getTypeTagType(row.type)" size="small">
          {{ getTypeText(row.type) }}
        </el-tag>
      </template>

      <template #status="{ row }">
        <el-tag :type="getStatusTagType(row.status)" size="small">
          {{ getStatusText(row.status) }}
        </el-tag>
      </template>

      <template #action="{ row }">
        <el-button type="primary" link size="small" @click="handleAddChild(row)">
          新增
        </el-button>
        <el-button type="success" link size="small" @click="handleEdit(row)">
          编辑
        </el-button>
        <el-button type="danger" link size="small" @click="handleDelete(row)">
          删除
        </el-button>
      </template>
    </BaseTable>

    <BaseDialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑菜单' : '新增菜单'"
      width="600px"
      @confirm="handleSubmit"
    >
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="上级菜单">
              <el-tree-select
                v-model="formData.parentId"
                :data="tableData"
                :props="{ label: 'name', value: 'id', children: 'children' }"
                check-strictly
                :disabled="isEdit"
                clearable
                placeholder="选择上级菜单"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="菜单类型">
              <el-radio-group v-model="formData.type">
                <el-radio
                  v-for="item in menuTypeOptions"
                  :key="item.value"
                  :value="item.value"
                >
                  {{ item.label }}
                </el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="菜单名称" prop="name">
              <el-input v-model="formData.name" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="排序" prop="sort">
              <el-input-number v-model="formData.sort" :min="0" :max="999" />
            </el-form-item>
          </el-col>
          <el-col v-if="formData.type !== MenuTypeEnum.BUTTON" :span="12">
            <el-form-item label="路由地址">
              <el-input v-model="formData.path" />
            </el-form-item>
          </el-col>
          <el-col v-if="formData.type === MenuTypeEnum.MENU" :span="12">
            <el-form-item label="组件路径">
              <el-input v-model="formData.component" />
            </el-form-item>
          </el-col>
          <el-col v-if="formData.type === MenuTypeEnum.BUTTON" :span="24">
            <el-form-item label="权限标识">
              <el-input v-model="formData.perms" placeholder="如: system:user:add" />
            </el-form-item>
          </el-col>
          <el-col v-if="formData.type !== MenuTypeEnum.BUTTON" :span="12">
            <el-form-item label="菜单图标">
              <IconSelect v-model="formData.icon" />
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
          <el-col v-if="formData.type === MenuTypeEnum.MENU" :span="12">
            <el-form-item label="是否缓存">
              <el-switch v-model="formData.keepAlive" :active-value="1" :inactive-value="0" />
            </el-form-item>
          </el-col>
          <el-col v-if="formData.type === MenuTypeEnum.MENU" :span="12">
            <el-form-item label="是否显示">
              <el-switch v-model="formData.visible" :active-value="1" :inactive-value="0" />
            </el-form-item>
          </el-col>
        </el-row>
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
