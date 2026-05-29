<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { list, getById, create, update, remove } from '@/api/system/dept'
import type { DeptItem, DeptTreeItem } from '@shared/types'
import { StatusEnum } from '@shared/enums'

const loading = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)
const selectedDeptId = ref<number | null>(null)

const deptTree = ref<DeptTreeItem[]>([])

const columns = [
  { prop: 'name', label: '部门名称', minWidth: '200', align: 'left' as const },
  { prop: 'leader', label: '负责人', width: '120', align: 'center' as const },
  { prop: 'phone', label: '联系电话', width: '150', align: 'center' as const },
  { prop: 'email', label: '邮箱', minWidth: '180', align: 'center' as const },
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

const formData = reactive<DeptItem>({
  id: 0,
  parentId: 0,
  name: '',
  leader: '',
  phone: '',
  email: '',
  sort: 0,
  status: StatusEnum.ENABLED
})

const formRef = ref()

const formRules = {
  name: [{ required: true, message: '请输入部门名称', trigger: 'blur' }],
  sort: [{ required: true, message: '请输入排序', trigger: 'blur' }]
}

const getStatusTagType = (status: number) => {
  return status === StatusEnum.ENABLED ? 'success' : 'danger'
}

const getStatusText = (status: number) => {
  return status === StatusEnum.ENABLED ? '启用' : '禁用'
}

const fetchData = async () => {
  loading.value = true
  try {
    deptTree.value = await list()
  } finally {
    loading.value = false
  }
}

const handleNodeClick = (data: DeptItem) => {
  selectedDeptId.value = data.id
}

const handleAdd = (parentId = 0) => {
  isEdit.value = false
  Object.assign(formData, {
    id: 0,
    parentId,
    name: '',
    leader: '',
    phone: '',
    email: '',
    sort: 0,
    status: StatusEnum.ENABLED
  })
  dialogVisible.value = true
}

const handleAddChild = (row: DeptItem) => {
  handleAdd(row.id)
}

const handleEdit = async (row: DeptItem) => {
  isEdit.value = true
  try {
    const data = await getById(row.id)
    Object.assign(formData, data)
    dialogVisible.value = true
  } catch (error) {
    ElMessage.error('获取部门信息失败')
  }
}

const handleDelete = async (row: DeptItem) => {
  try {
    await ElMessageBox.confirm(`确定要删除部门"${row.name}"吗？`, '提示', {
      type: 'warning'
    })
    await remove(row.id)
    ElMessage.success('删除成功')
    fetchData()
  } catch {
    // user cancelled
  }
}

const handleStatusChange = async (row: DeptItem, status: number) => {
  try {
    await update(row.id, { ...row, status })
    ElMessage.success('状态更新成功')
    row.status = status
  } catch (error) {
    ElMessage.error('状态更新失败')
    fetchData()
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
  <div class="page-container dept-container">
    <div class="dept-tree">
      <div class="tree-header">
        <h3>部门结构</h3>
        <el-button type="primary" size="small" @click="handleAdd()">
          <el-icon><Plus /></el-icon>
          新增
        </el-button>
      </div>
      <el-tree
        :data="deptTree"
        :props="{ label: 'name', children: 'children' }"
        :default-expand-all="true"
        node-key="id"
        highlight-current
        @node-click="handleNodeClick"
      />
    </div>

    <div class="dept-table">
      <BaseTable
        :columns="columns"
        :data="deptTree"
        :loading="loading"
        :show-index="false"
        row-key="id"
        :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
      >
        <template #status="{ row }">
          <el-switch
            :model-value="row.status === StatusEnum.ENABLED"
            size="small"
            @change="(val) => handleStatusChange(row, val ? StatusEnum.ENABLED : StatusEnum.DISABLED)"
          />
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
    </div>

    <BaseDialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑部门' : '新增部门'"
      width="600px"
      @confirm="handleSubmit"
    >
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="上级部门">
              <el-tree-select
                v-model="formData.parentId"
                :data="deptTree"
                :props="{ label: 'name', value: 'id', children: 'children' }"
                check-strictly
                :disabled="isEdit"
                clearable
                placeholder="选择上级部门"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="部门名称" prop="name">
              <el-input v-model="formData.name" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="负责人">
              <el-input v-model="formData.leader" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="联系电话">
              <el-input v-model="formData.phone" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="邮箱">
              <el-input v-model="formData.email" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="排序" prop="sort">
              <el-input-number v-model="formData.sort" :min="0" :max="999" />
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
        </el-row>
      </el-form>
    </BaseDialog>
  </div>
</template>

<style lang="scss" scoped>
.dept-container {
  display: flex;
  gap: 16px;
}

.dept-tree {
  width: 280px;
  background: #fff;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);

  .tree-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
    padding-bottom: 12px;
    border-bottom: 1px solid #eee;

    h3 {
      margin: 0;
      font-size: 16px;
    }
  }
}

.dept-table {
  flex: 1;
}
</style>
