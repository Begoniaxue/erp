<template>
  <div class="menu-container">
    <div class="toolbar">
      <el-button type="primary" :icon="Plus" v-permission="'system:menu:add'" @click="openDialog()">新增菜单</el-button>
      <el-button :icon="Sort" @click="toggleExpand">展开/折叠</el-button>
    </div>

    <el-table
      ref="tableRef"
      :data="menuTree"
      border
      row-key="id"
      :default-expand-all="isExpandAll"
      :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
      v-loading="loading"
    >
      <el-table-column prop="menu_name" label="菜单名称" min-width="160" />
      <el-table-column label="图标" width="80" align="center">
        <template #default="{ row }">
          <el-icon v-if="row.icon"><component :is="row.icon" /></el-icon>
        </template>
      </el-table-column>
      <el-table-column prop="permission" label="权限标识" min-width="160" />
      <el-table-column label="类型" width="100" align="center">
        <template #default="{ row }">
          <el-tag v-if="row.menu_type === 1" type="warning">目录</el-tag>
          <el-tag v-else-if="row.menu_type === 2">菜单</el-tag>
          <el-tag v-else-if="row.menu_type === 3" type="info">按钮</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="sort" label="排序" width="80" align="center" />
      <el-table-column label="状态" width="80" align="center">
        <template #default="{ row }">
          <el-tag :type="row.status === 1 ? 'success' : 'danger'">{{ row.status === 1 ? '启用' : '停用' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="200" align="center" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" :icon="Plus" v-permission="'system:menu:add'" @click="openDialog(undefined, row.id)">新增</el-button>
          <el-button link type="primary" :icon="Edit" v-permission="'system:menu:edit'" @click="openDialog(row)">编辑</el-button>
          <el-button link type="danger" :icon="Delete" v-permission="'system:menu:delete'" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑菜单' : '新增菜单'"
      width="600px"
      :close-on-click-modal="false"
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="上级菜单" prop="parent_id">
          <el-tree-select
            v-model="form.parent_id"
            :data="parentTreeOptions"
            :props="{ label: 'menu_name', value: 'id', children: 'children' }"
            placeholder="请选择上级菜单"
            check-strictly
            clearable
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="菜单类型" prop="menu_type">
          <el-radio-group v-model="form.menu_type">
            <el-radio :value="1">目录</el-radio>
            <el-radio :value="2">菜单</el-radio>
            <el-radio :value="3">按钮</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="菜单名称" prop="menu_name">
          <el-input v-model="form.menu_name" placeholder="请输入菜单名称" />
        </el-form-item>
        <el-form-item v-if="form.menu_type !== 3" label="路由路径" prop="path">
          <el-input v-model="form.path" placeholder="请输入路由路径" />
        </el-form-item>
        <el-form-item v-if="form.menu_type === 2" label="组件路径" prop="component">
          <el-input v-model="form.component" placeholder="请输入组件路径" />
        </el-form-item>
        <el-form-item v-if="form.menu_type !== 3" label="图标" prop="icon">
          <el-input v-model="form.icon" placeholder="请输入图标名称" />
        </el-form-item>
        <el-form-item label="权限标识" prop="permission">
          <el-input v-model="form.permission" placeholder="请输入权限标识" />
        </el-form-item>
        <el-form-item label="排序" prop="sort">
          <el-input-number v-model="form.sort" :min="0" controls-position="right" />
        </el-form-item>
        <el-form-item v-if="form.menu_type !== 3" label="是否可见" prop="visible">
          <el-radio-group v-model="form.visible">
            <el-radio :value="1">显示</el-radio>
            <el-radio :value="0">隐藏</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio :value="1">启用</el-radio>
            <el-radio :value="0">停用</el-radio>
          </el-radio-group>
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
import { ref, reactive, computed, onMounted, nextTick } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { Plus, Edit, Delete, Sort } from '@element-plus/icons-vue'
import { getMenuTree, createMenu, updateMenu, deleteMenu } from '@/api/menu'

interface MenuItem {
  id: number
  parent_id: number
  menu_name: string
  path: string | null
  component: string | null
  icon: string | null
  permission: string | null
  menu_type: number
  sort: number
  visible: number
  status: number
  children: MenuItem[]
}

const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)
const isExpandAll = ref(true)
const currentMenuId = ref(0)

const menuTree = ref<MenuItem[]>([])
const tableRef = ref<any>()
const formRef = ref<FormInstance>()

const form = reactive({
  parent_id: 0,
  menu_name: '',
  path: '',
  component: '',
  icon: '',
  permission: '',
  menu_type: 1,
  sort: 0,
  visible: 1,
  status: 1,
})

const rules: FormRules = {
  menu_name: [{ required: true, message: '请输入菜单名称', trigger: 'blur' }],
}

const parentTreeOptions = computed(() => {
  return [{ id: 0, menu_name: '根目录', children: menuTree.value }]
})

async function loadMenuTree() {
  loading.value = true
  try {
    const res: any = await getMenuTree()
    menuTree.value = res.data || []
  } catch {
    ElMessage.error('获取菜单树失败')
  } finally {
    loading.value = false
  }
}

function toggleExpand() {
  isExpandAll.value = !isExpandAll.value
  const table = tableRef.value
  if (!table) return
  const data = menuTree.value
  const walk = (list: MenuItem[]) => {
    for (const item of list) {
      table.toggleRowExpansion(item, isExpandAll.value)
      if (item.children?.length) walk(item.children)
    }
  }
  nextTick(() => walk(data))
}

function openDialog(row?: MenuItem, parentId?: number) {
  isEdit.value = !!row
  if (row) {
    currentMenuId.value = row.id
    form.parent_id = row.parent_id
    form.menu_name = row.menu_name
    form.path = row.path || ''
    form.component = row.component || ''
    form.icon = row.icon || ''
    form.permission = row.permission || ''
    form.menu_type = row.menu_type
    form.sort = row.sort
    form.visible = row.visible
    form.status = row.status
  } else {
    currentMenuId.value = 0
    form.parent_id = parentId ?? 0
  }
  dialogVisible.value = true
}

function resetForm() {
  form.parent_id = 0
  form.menu_name = ''
  form.path = ''
  form.component = ''
  form.icon = ''
  form.permission = ''
  form.menu_type = 1
  form.sort = 0
  form.visible = 1
  form.status = 1
  formRef.value?.resetFields()
}

async function handleSubmit() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  submitLoading.value = true
  try {
    const data: any = { ...form }
    if (data.menu_type === 3) {
      data.path = ''
      data.component = ''
      data.icon = ''
      data.visible = 1
    }
    if (isEdit.value) {
      await updateMenu(currentMenuId.value, data)
      ElMessage.success('修改成功')
    } else {
      await createMenu(data)
      ElMessage.success('新增成功')
    }
    dialogVisible.value = false
    loadMenuTree()
  } catch {
  } finally {
    submitLoading.value = false
  }
}

async function handleDelete(row: MenuItem) {
  if (row.children?.length) {
    ElMessage.warning('请先删除子菜单')
    return
  }
  try {
    await ElMessageBox.confirm(`确认删除菜单「${row.menu_name}」？`, '提示', { type: 'warning' })
    await deleteMenu(row.id)
    ElMessage.success('删除成功')
    loadMenuTree()
  } catch {
  }
}

onMounted(() => {
  loadMenuTree()
})
</script>

<style scoped>
.menu-container {
  padding: 20px;
}

.toolbar {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
}
</style>
