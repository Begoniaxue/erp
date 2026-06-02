<template>
  <div class="dept-container">
    <el-row :gutter="16">
      <el-col :span="8">
        <el-card shadow="hover">
          <template #header>
            <div class="tree-header">
              <span class="card-title">部门架构</span>
              <el-button type="primary" :icon="Plus" size="small" v-permission="'system:dept:add'" @click="openDialog()">新增</el-button>
            </div>
          </template>
          <el-input v-model="filterText" placeholder="搜索部门" clearable style="margin-bottom: 12px" />
          <el-tree
            ref="treeRef"
            :data="deptTree"
            :props="{ label: 'dept_name', children: 'children' }"
            node-key="id"
            highlight-current
            :filter-node-method="filterNode"
            @node-click="handleNodeClick"
          />
        </el-card>
      </el-col>

      <el-col :span="16">
        <el-card shadow="hover">
          <template #header>
            <span class="card-title">{{ selectedDept ? '部门详情' : '请选择部门' }}</span>
          </template>
          <template v-if="selectedDept">
            <el-descriptions :column="2" border>
              <el-descriptions-item label="部门名称">{{ selectedDept.dept_name }}</el-descriptions-item>
              <el-descriptions-item label="负责人">{{ selectedDept.leader || '-' }}</el-descriptions-item>
              <el-descriptions-item label="排序">{{ selectedDept.sort }}</el-descriptions-item>
              <el-descriptions-item label="状态">
                <el-switch
                  :model-value="selectedDept.status === 1"
                  @change="(val: boolean) => handleStatusChange(val)"
                  v-permission="'system:dept:edit'"
                />
              </el-descriptions-item>
            </el-descriptions>
            <div class="detail-actions">
              <el-button type="primary" :icon="Edit" v-permission="'system:dept:edit'" @click="openDialog(selectedDept)">编辑</el-button>
              <el-button type="danger" :icon="Delete" v-permission="'system:dept:delete'" @click="handleDelete">删除</el-button>
            </div>
          </template>
          <el-empty v-else description="请在左侧选择一个部门查看详情" />
        </el-card>
      </el-col>
    </el-row>

    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑部门' : '新增部门'"
      width="500px"
      :close-on-click-modal="false"
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="上级部门" prop="parent_id">
          <el-tree-select
            v-model="form.parent_id"
            :data="parentTreeOptions"
            :props="{ label: 'dept_name', value: 'id', children: 'children' }"
            placeholder="请选择上级部门"
            check-strictly
            clearable
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="部门名称" prop="dept_name">
          <el-input v-model="form.dept_name" placeholder="请输入部门名称" />
        </el-form-item>
        <el-form-item label="负责人" prop="leader">
          <el-input v-model="form.leader" placeholder="请输入负责人" />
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
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, onMounted } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { Plus, Edit, Delete } from '@element-plus/icons-vue'
import { getDeptTree, createDept, updateDept, updateDeptStatus, deleteDept } from '@/api/dept'

interface DeptItem {
  id: number
  parent_id: number
  dept_name: string
  leader: string
  sort: number
  status: number
  children: DeptItem[]
}

const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)
const filterText = ref('')

const deptTree = ref<DeptItem[]>([])
const selectedDept = ref<DeptItem | null>(null)
const currentDeptId = ref(0)

const treeRef = ref<any>()
const formRef = ref<FormInstance>()

const form = reactive({
  parent_id: 0,
  dept_name: '',
  leader: '',
  sort: 0,
  status: 1,
})

const rules: FormRules = {
  dept_name: [{ required: true, message: '请输入部门名称', trigger: 'blur' }],
}

const parentTreeOptions = computed(() => {
  return [{ id: 0, dept_name: '根部门', children: deptTree.value }]
})

watch(filterText, (val) => {
  treeRef.value?.filter(val)
})

function filterNode(value: string, data: DeptItem) {
  if (!value) return true
  return data.dept_name.includes(value)
}

async function loadDeptTree() {
  loading.value = true
  try {
    const res: any = await getDeptTree()
    deptTree.value = res.data || []
  } catch {
    ElMessage.error('获取部门树失败')
  } finally {
    loading.value = false
  }
}

function handleNodeClick(data: DeptItem) {
  selectedDept.value = data
  currentDeptId.value = data.id
}

function openDialog(row?: DeptItem) {
  isEdit.value = !!row
  if (row) {
    currentDeptId.value = row.id
    form.parent_id = row.parent_id
    form.dept_name = row.dept_name
    form.leader = row.leader || ''
    form.sort = row.sort
    form.status = row.status
  } else {
    currentDeptId.value = 0
    form.parent_id = selectedDept.value?.id ?? 0
  }
  dialogVisible.value = true
}

function resetForm() {
  form.parent_id = 0
  form.dept_name = ''
  form.leader = ''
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
      await updateDept(currentDeptId.value, { ...form })
      ElMessage.success('修改成功')
    } else {
      await createDept({ ...form })
      ElMessage.success('新增成功')
    }
    dialogVisible.value = false
    loadDeptTree()
  } catch {
  } finally {
    submitLoading.value = false
  }
}

async function handleStatusChange(val: boolean) {
  if (!selectedDept.value) return
  try {
    await updateDeptStatus(selectedDept.value.id, val ? 1 : 0)
    ElMessage.success('状态更新成功')
    loadDeptTree()
  } catch {
  }
}

async function handleDelete() {
  if (!selectedDept.value) return
  if (selectedDept.value.children?.length) {
    ElMessage.warning('请先删除子部门')
    return
  }
  try {
    await ElMessageBox.confirm(`确认删除部门「${selectedDept.value.dept_name}」？`, '提示', { type: 'warning' })
    await deleteDept(selectedDept.value.id)
    ElMessage.success('删除成功')
    selectedDept.value = null
    loadDeptTree()
  } catch {
  }
}

onMounted(() => {
  loadDeptTree()
})
</script>

<style scoped>
.dept-container {
  padding: 20px;
}

.tree-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
}

.detail-actions {
  margin-top: 20px;
  display: flex;
  gap: 12px;
}
</style>
