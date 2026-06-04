<template>
  <div class="supplier-container">
    <div class="toolbar">
      <el-input
        v-model="searchKey"
        placeholder="搜索供应商名称"
        clearable
        style="width: 240px"
        :prefix-icon="Search"
        @clear="loadSuppliers"
        @keyup.enter="loadSuppliers"
      />
      <el-button type="primary" :icon="Plus" @click="openDialog()">新增供应商</el-button>
    </div>

    <el-table :data="filteredSuppliers" border stripe row-key="id" v-loading="loading">
      <el-table-column prop="supplier_code" label="供应商编码" width="140" />
      <el-table-column prop="supplier_name" label="供应商名称" min-width="180" />
      <el-table-column prop="category_name" label="供应商分类" width="120" />
      <el-table-column prop="credit_level" label="信用等级" width="100" align="center">
        <template #default="{ row }">
          <el-tag :type="getCreditTagType(row.credit_level)">{{ row.credit_level }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="contact_person" label="联系人" width="100" />
      <el-table-column prop="contact_phone" label="联系电话" width="130" />
      <el-table-column prop="cooperate_status" label="合作状态" width="100" align="center">
        <template #default="{ row }">
          <el-tag :type="row.cooperate_status === 1 ? 'success' : row.cooperate_status === 2 ? 'warning' : 'danger'">
            {{ getCooperateStatusText(row.cooperate_status) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="200" align="center" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" :icon="Edit" @click="openDialog(row)">编辑</el-button>
          <el-button link type="danger" :icon="Delete" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑供应商' : '新增供应商'"
      width="600px"
      :close-on-click-modal="false"
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="供应商编码" prop="supplier_code">
          <el-input v-model="form.supplier_code" placeholder="请输入供应商编码" />
        </el-form-item>
        <el-form-item label="供应商名称" prop="supplier_name">
          <el-input v-model="form.supplier_name" placeholder="请输入供应商名称" />
        </el-form-item>
        <el-form-item label="供应商分类" prop="category_id">
          <el-select v-model="form.category_id" placeholder="请选择分类" style="width: 100%">
            <el-option
              v-for="cat in categories"
              :key="cat.id"
              :label="cat.category_name"
              :value="cat.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="信用等级" prop="credit_level">
          <el-select v-model="form.credit_level" placeholder="请选择信用等级" style="width: 100%">
            <el-option label="A级" value="A" />
            <el-option label="B级" value="B" />
            <el-option label="C级" value="C" />
            <el-option label="D级" value="D" />
          </el-select>
        </el-form-item>
        <el-form-item label="联系人" prop="contact_person">
          <el-input v-model="form.contact_person" placeholder="请输入联系人" />
        </el-form-item>
        <el-form-item label="联系电话" prop="contact_phone">
          <el-input v-model="form.contact_phone" placeholder="请输入联系电话" />
        </el-form-item>
        <el-form-item label="联系邮箱" prop="contact_email">
          <el-input v-model="form.contact_email" placeholder="请输入联系邮箱" />
        </el-form-item>
        <el-form-item label="地址" prop="address">
          <el-input v-model="form.address" type="textarea" :rows="2" placeholder="请输入地址" />
        </el-form-item>
        <el-form-item label="合作状态" prop="cooperate_status">
          <el-radio-group v-model="form.cooperate_status">
            <el-radio :value="1">合作中</el-radio>
            <el-radio :value="2">暂停</el-radio>
            <el-radio :value="3">终止</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" type="textarea" :rows="2" placeholder="请输入备注" />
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
  getSupplierList,
  createSupplier,
  updateSupplier,
  deleteSupplier,
  getSupplierCategoryList
} from '@/api/purchase'

interface SupplierItem {
  id: number
  supplier_code: string
  supplier_name: string
  category_id: number
  category_name: string
  credit_level: string
  contact_person: string
  contact_phone: string
  contact_email: string
  address: string
  cooperate_status: number
  remark: string
}

interface CategoryItem {
  id: number
  category_name: string
}

const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)
const searchKey = ref('')
const currentId = ref(0)

const suppliers = ref<SupplierItem[]>([])
const categories = ref<CategoryItem[]>([])

const formRef = ref<FormInstance>()

const form = reactive({
  supplier_code: '',
  supplier_name: '',
  category_id: null as unknown as number,
  credit_level: 'B',
  contact_person: '',
  contact_phone: '',
  contact_email: '',
  address: '',
  cooperate_status: 1,
  remark: '',
})

const rules: FormRules = {
  supplier_code: [{ required: true, message: '请输入供应商编码', trigger: 'blur' }],
  supplier_name: [{ required: true, message: '请输入供应商名称', trigger: 'blur' }],
}

const filteredSuppliers = computed(() => {
  if (!searchKey.value) return suppliers.value
  return suppliers.value.filter(s => s.supplier_name.includes(searchKey.value))
})

function getCreditTagType(level: string): string {
  const map: Record<string, string> = {
    'A': 'success',
    'B': 'warning',
    'C': 'info',
    'D': 'danger',
  }
  return map[level] || 'info'
}

function getCooperateStatusText(status: number): string {
  const map: Record<number, string> = {
    1: '合作中',
    2: '暂停',
    3: '终止',
  }
  return map[status] || '未知'
}

async function loadSuppliers() {
  loading.value = true
  try {
    const res: any = await getSupplierList()
    suppliers.value = res.data || []
  } catch {
    ElMessage.error('获取供应商列表失败')
  } finally {
    loading.value = false
  }
}

async function loadCategories() {
  try {
    const res: any = await getSupplierCategoryList()
    categories.value = res.data || []
  } catch {
    ElMessage.error('获取分类列表失败')
  }
}

function openDialog(row?: SupplierItem) {
  isEdit.value = !!row
  if (row) {
    currentId.value = row.id
    form.supplier_code = row.supplier_code
    form.supplier_name = row.supplier_name
    form.category_id = row.category_id
    form.credit_level = row.credit_level
    form.contact_person = row.contact_person
    form.contact_phone = row.contact_phone
    form.contact_email = row.contact_email
    form.address = row.address
    form.cooperate_status = row.cooperate_status
    form.remark = row.remark
  } else {
    currentId.value = 0
  }
  dialogVisible.value = true
}

function resetForm() {
  form.supplier_code = ''
  form.supplier_name = ''
  form.category_id = null as unknown as number
  form.credit_level = 'B'
  form.contact_person = ''
  form.contact_phone = ''
  form.contact_email = ''
  form.address = ''
  form.cooperate_status = 1
  form.remark = ''
  formRef.value?.resetFields()
}

async function handleSubmit() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  submitLoading.value = true
  try {
    if (isEdit.value) {
      await updateSupplier(currentId.value, { ...form })
      ElMessage.success('修改成功')
    } else {
      await createSupplier({ ...form })
      ElMessage.success('新增成功')
    }
    dialogVisible.value = false
    loadSuppliers()
  } catch {
  } finally {
    submitLoading.value = false
  }
}

async function handleDelete(row: SupplierItem) {
  try {
    await ElMessageBox.confirm(`确认删除供应商「${row.supplier_name}」？`, '提示', { type: 'warning' })
    await deleteSupplier(row.id)
    ElMessage.success('删除成功')
    loadSuppliers()
  } catch {
  }
}

onMounted(() => {
  loadSuppliers()
  loadCategories()
})
</script>

<style scoped>
.supplier-container {
  padding: 20px;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
</style>
