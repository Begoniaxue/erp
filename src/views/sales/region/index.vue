<template>
  <div class="region-container">
    <div class="toolbar">
      <el-input
        v-model="searchKey"
        placeholder="搜索区域名称/编码"
        clearable
        style="width: 240px"
        :prefix-icon="Search"
        @clear="loadRegions"
        @keyup.enter="loadRegions"
      />
      <el-button type="primary" :icon="Plus" @click="openDialog()">新增区域</el-button>
    </div>

    <el-table :data="filteredRegions" border stripe row-key="id" v-loading="loading">
      <el-table-column prop="region_code" label="区域编码" width="140" />
      <el-table-column prop="region_name" label="区域名称" min-width="180" />
      <el-table-column prop="parent_name" label="上级区域" width="140" />
      <el-table-column prop="manager_name" label="区域负责人" width="120" />
      <el-table-column prop="remark" label="备注" min-width="200" />
      <el-table-column label="操作" width="200" align="center" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" :icon="Edit" @click="openDialog(row)">编辑</el-button>
          <el-button link type="danger" :icon="Delete" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑区域' : '新增区域'"
      width="500px"
      :close-on-click-modal="false"
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="区域编码" prop="region_code">
          <el-input v-model="form.region_code" placeholder="请输入区域编码" />
        </el-form-item>
        <el-form-item label="区域名称" prop="region_name">
          <el-input v-model="form.region_name" placeholder="请输入区域名称" />
        </el-form-item>
        <el-form-item label="上级区域" prop="parent_id">
          <el-select v-model="form.parent_id" placeholder="请选择上级区域" clearable style="width: 100%">
            <el-option
              v-for="region in parentRegions"
              :key="region.id"
              :label="region.region_name"
              :value="region.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="区域负责人" prop="manager_id">
          <el-select v-model="form.manager_id" placeholder="请选择负责人" style="width: 100%">
            <el-option
              v-for="employee in employees"
              :key="employee.id"
              :label="employee.name"
              :value="employee.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" type="textarea" :rows="3" placeholder="请输入备注" />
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
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { Search, Plus, Edit, Delete } from '@element-plus/icons-vue'
import {
  getRegionList,
  createRegion,
  updateRegion,
  deleteRegion
} from '@/api/sales'

interface RegionItem {
  id: number
  region_code: string
  region_name: string
  parent_id: number
  parent_name: string
  manager_id: number
  manager_name: string
  remark: string
}

const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)
const searchKey = ref('')
const currentId = ref(0)

const regions = ref<RegionItem[]>([])
const parentRegions = ref<any[]>([])
const employees = ref<any[]>([
  { id: 1, name: '张三' },
  { id: 2, name: '李四' },
  { id: 3, name: '王五' },
  { id: 4, name: '赵六' },
])

const formRef = ref<FormInstance>()

const form = reactive({
  region_code: '',
  region_name: '',
  parent_id: null as unknown as number,
  manager_id: null as unknown as number,
  remark: '',
})

const rules: FormRules = {
  region_code: [{ required: true, message: '请输入区域编码', trigger: 'blur' }],
  region_name: [{ required: true, message: '请输入区域名称', trigger: 'blur' }],
}

const filteredRegions = computed(() => {
  if (!searchKey.value) return regions.value
  return regions.value.filter(r => 
    r.region_name.includes(searchKey.value) || r.region_code.includes(searchKey.value)
  )
})

async function loadRegions() {
  loading.value = true
  try {
    const res: any = await getRegionList()
    regions.value = res.data || []
    parentRegions.value = regions.value.filter(r => r.parent_id === 0)
  } catch {
    ElMessage.error('获取区域列表失败')
  } finally {
    loading.value = false
  }
}

function openDialog(row?: RegionItem) {
  isEdit.value = !!row
  if (row) {
    currentId.value = row.id
    form.region_code = row.region_code
    form.region_name = row.region_name
    form.parent_id = row.parent_id
    form.manager_id = row.manager_id
    form.remark = row.remark
  } else {
    currentId.value = 0
  }
  dialogVisible.value = true
}

function resetForm() {
  form.region_code = ''
  form.region_name = ''
  form.parent_id = null as unknown as number
  form.manager_id = null as unknown as number
  form.remark = ''
  formRef.value?.resetFields()
}

async function handleSubmit() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  submitLoading.value = true
  try {
    if (isEdit.value) {
      await updateRegion(currentId.value, { ...form })
      ElMessage.success('修改成功')
    } else {
      await createRegion({ ...form })
      ElMessage.success('新增成功')
    }
    dialogVisible.value = false
    loadRegions()
  } catch {
  } finally {
    submitLoading.value = false
  }
}

async function handleDelete(row: RegionItem) {
  try {
    await ElMessageBox.confirm(`确认删除区域「${row.region_name}」？`, '提示', { type: 'warning' })
    await deleteRegion(row.id)
    ElMessage.success('删除成功')
    loadRegions()
  } catch {
  }
}

onMounted(() => {
  loadRegions()
})
</script>

<style scoped>
.region-container {
  padding: 20px;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
</style>
