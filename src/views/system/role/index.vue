<template>
  <div class="role-container">
    <div class="toolbar">
      <el-input
        v-model="searchKey"
        placeholder="搜索角色名称"
        clearable
        style="width: 240px"
        :prefix-icon="Search"
        @clear="loadRoles"
        @keyup.enter="loadRoles"
      />
      <el-button type="primary" :icon="Plus" v-permission="'system:role:add'" @click="openDialog()">新增角色</el-button>
    </div>

    <el-table :data="filteredRoles" border stripe row-key="id" v-loading="loading">
      <el-table-column prop="role_name" label="角色名称" min-width="120" />
      <el-table-column prop="role_key" label="角色标识" min-width="120" />
      <el-table-column prop="sort" label="排序" width="80" align="center" />
      <el-table-column label="状态" width="100" align="center">
        <template #default="{ row }">
          <el-switch
            :model-value="row.status === 1"
            @change="(val: boolean) => handleStatusChange(row, val)"
            v-permission="'system:role:edit'"
          />
        </template>
      </el-table-column>
      <el-table-column label="操作" width="240" align="center" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" :icon="Edit" v-permission="'system:role:edit'" @click="openDialog(row)">编辑</el-button>
          <el-button link type="warning" :icon="Setting" v-permission="'system:role:assign'" @click="openPermissionDialog(row)">权限分配</el-button>
          <el-button link type="danger" :icon="Delete" v-permission="'system:role:delete'" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑角色' : '新增角色'"
      width="500px"
      :close-on-click-modal="false"
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="角色名称" prop="role_name">
          <el-input v-model="form.role_name" placeholder="请输入角色名称" />
        </el-form-item>
        <el-form-item label="角色标识" prop="role_key">
          <el-input v-model="form.role_key" placeholder="请输入角色标识" />
        </el-form-item>
        <el-form-item label="排序" prop="sort">
          <el-input-number v-model="form.sort" :min="0" controls-position="right" />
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

    <el-dialog
      v-model="permDialogVisible"
      title="权限分配"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-tree
        ref="menuTreeRef"
        :data="menuTree"
        show-checkbox
        node-key="id"
        :default-checked-keys="checkedKeys"
        :props="{ label: 'menu_name', children: 'children' }"
      />
      <template #footer>
        <el-button @click="permDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="permLoading" @click="handleAssignPermission">确认分配</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { Search, Plus, Edit, Delete, Setting } from '@element-plus/icons-vue'
import { getRoleList, createRole, updateRole, deleteRole, assignRoleMenus } from '@/api/role'
import { getMenuTree } from '@/api/menu'

interface RoleItem {
  id: number
  role_name: string
  role_key: string
  sort: number
  status: number
  menus?: number[]
}

const loading = ref(false)
const submitLoading = ref(false)
const permLoading = ref(false)
const dialogVisible = ref(false)
const permDialogVisible = ref(false)
const isEdit = ref(false)
const searchKey = ref('')
const currentRoleId = ref(0)

const roles = ref<RoleItem[]>([])
const menuTree = ref<any[]>([])
const checkedKeys = ref<number[]>([])

const formRef = ref<FormInstance>()
const menuTreeRef = ref<any>()

const form = reactive({
  role_name: '',
  role_key: '',
  sort: 0,
  status: 1,
})

const rules: FormRules = {
  role_name: [{ required: true, message: '请输入角色名称', trigger: 'blur' }],
  role_key: [{ required: true, message: '请输入角色标识', trigger: 'blur' }],
}

const filteredRoles = computed(() => {
  if (!searchKey.value) return roles.value
  return roles.value.filter(r => r.role_name.includes(searchKey.value))
})

async function loadRoles() {
  loading.value = true
  try {
    const res: any = await getRoleList()
    roles.value = res.data || []
  } catch {
    ElMessage.error('获取角色列表失败')
  } finally {
    loading.value = false
  }
}

async function loadMenuTree() {
  try {
    const res: any = await getMenuTree()
    menuTree.value = res.data || []
  } catch {
    ElMessage.error('获取菜单树失败')
  }
}

function openDialog(row?: RoleItem) {
  isEdit.value = !!row
  if (row) {
    currentRoleId.value = row.id
    form.role_name = row.role_name
    form.role_key = row.role_key
    form.sort = row.sort
    form.status = row.status
  } else {
    currentRoleId.value = 0
  }
  dialogVisible.value = true
}

function resetForm() {
  form.role_name = ''
  form.role_key = ''
  form.sort = 0
  form.status = 1
  formRef.value?.resetFields()
}

async function handleSubmit() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  submitLoading.value = true
  try {
    if (isEdit.value) {
      await updateRole(currentRoleId.value, { ...form })
      ElMessage.success('修改成功')
    } else {
      await createRole({ role_name: form.role_name, role_key: form.role_key, sort: form.sort })
      ElMessage.success('新增成功')
    }
    dialogVisible.value = false
    loadRoles()
  } catch {
  } finally {
    submitLoading.value = false
  }
}

async function handleStatusChange(row: RoleItem, val: boolean) {
  try {
    await updateRole(row.id, { role_name: row.role_name, role_key: row.role_key, sort: row.sort, status: val ? 1 : 0 })
    ElMessage.success('状态更新成功')
    loadRoles()
  } catch {
  }
}

async function handleDelete(row: RoleItem) {
  try {
    await ElMessageBox.confirm(`确认删除角色「${row.role_name}」？`, '提示', { type: 'warning' })
    await deleteRole(row.id)
    ElMessage.success('删除成功')
    loadRoles()
  } catch {
  }
}

function openPermissionDialog(row: RoleItem) {
  currentRoleId.value = row.id
  checkedKeys.value = row.menus || []
  permDialogVisible.value = true
}

async function handleAssignPermission() {
  permLoading.value = true
  try {
    const checkedNodes = menuTreeRef.value?.getCheckedKeys(false)
    const halfChecked = menuTreeRef.value?.getHalfCheckedKeys()
    const menuIds = [...(checkedNodes || []), ...(halfChecked || [])]
    await assignRoleMenus(currentRoleId.value, menuIds)
    ElMessage.success('权限分配成功')
    permDialogVisible.value = false
    loadRoles()
  } catch {
  } finally {
    permLoading.value = false
  }
}

onMounted(() => {
  loadRoles()
  loadMenuTree()
})
</script>

<style scoped>
.role-container {
  padding: 20px;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
</style>
