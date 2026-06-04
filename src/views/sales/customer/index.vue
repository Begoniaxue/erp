<template>
  <div class="customer-container">
    <div class="toolbar">
      <el-input
        v-model="searchKey"
        placeholder="搜索客户名称/编码"
        clearable
        style="width: 240px"
        :prefix-icon="Search"
        @clear="loadCustomers"
        @keyup.enter="loadCustomers"
      />
      <el-button type="primary" :icon="Plus" @click="openDialog()">新增客户</el-button>
    </div>

    <el-table :data="filteredCustomers" border stripe row-key="id" v-loading="loading">
      <el-table-column prop="customer_code" label="客户编码" width="140" />
      <el-table-column prop="customer_name" label="客户名称" min-width="180" />
      <el-table-column prop="category_name" label="客户分类" width="120" />
      <el-table-column prop="region_name" label="区域" width="120" />
      <el-table-column prop="contact_person" label="联系人" width="100" />
      <el-table-column prop="contact_phone" label="联系电话" width="130" />
      <el-table-column prop="customer_level" label="客户等级" width="100" align="center">
        <template #default="{ row }">
          <el-tag :type="getLevelTagType(row.customer_level)">{{ row.customer_level }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="status" label="状态" width="100" align="center">
        <template #default="{ row }">
          <el-tag :type="row.status === 1 ? 'success' : 'danger'">{{ row.status === 1 ? '正常' : '禁用' }}</el-tag>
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
      :title="isEdit ? '编辑客户' : '新增客户'"
      width="600px"
      :close-on-click-modal="false"
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="客户编码" prop="customer_code">
          <el-input v-model="form.customer_code" placeholder="请输入客户编码" />
        </el-form-item>
        <el-form-item label="客户名称" prop="customer_name">
          <el-input v-model="form.customer_name" placeholder="请输入客户名称" />
        </el-form-item>
        <el-form-item label="客户分类" prop="category_id">
          <el-select v-model="form.category_id" placeholder="请选择分类" style="width: 100%">
            <el-option
              v-for="cat in categories"
              :key="cat.id"
              :label="cat.category_name"
              :value="cat.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="区域" prop="region_id">
          <el-select v-model="form.region_id" placeholder="请选择区域" style="width: 100%">
            <el-option
              v-for="region in regions"
              :key="region.id"
              :label="region.region_name"
              :value="region.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="联系人" prop="contact_person">
          <el-input v-model="form.contact_person" placeholder="请输入联系人" />
        </el-form-item>
        <el-form-item label="联系电话" prop="contact_phone">
          <el-input v-model="form.contact_phone" placeholder="请输入联系电话" />
        </el-form-item>
        <el-form-item label="客户等级" prop="customer_level">
          <el-select v-model="form.customer_level" placeholder="请选择客户等级" style="width: 100%">
            <el-option label="VIP" value="VIP" />
            <el-option label="A" value="A" />
            <el-option label="B" value="B" />
            <el-option label="C" value="C" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio :value="1">正常</el-radio>
            <el-radio :value="0">禁用</el-radio>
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
  getCustomerList,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  getCustomerCategoryList,
  getRegionList
} from '@/api/sales'

interface CustomerItem {
  id: number
  customer_code: string
  customer_name: string
  category_id: number
  category_name: string
  region_id: number
  region_name: string
  contact_person: string
  contact_phone: string
  customer_level: string
  status: number
  remark: string
}

const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)
const searchKey = ref('')
const currentId = ref(0)

const customers = ref<CustomerItem[]>([])
const categories = ref<any[]>([])
const regions = ref<any[]>([])

const formRef = ref<FormInstance>()

const form = reactive({
  customer_code: '',
  customer_name: '',
  category_id: null as unknown as number,
  region_id: null as unknown as number,
  contact_person: '',
  contact_phone: '',
  customer_level: 'B',
  status: 1,
  remark: '',
})

const rules: FormRules = {
  customer_code: [{ required: true, message: '请输入客户编码', trigger: 'blur' }],
  customer_name: [{ required: true, message: '请输入客户名称', trigger: 'blur' }],
}

const filteredCustomers = computed(() => {
  if (!searchKey.value) return customers.value
  return customers.value.filter(c => 
    c.customer_name.includes(searchKey.value) || c.customer_code.includes(searchKey.value)
  )
})

function getLevelTagType(level: string): any {
  const map: Record<string, any> = {
    'VIP': 'danger',
    'A': 'success',
    'B': 'warning',
    'C': 'info',
  }
  return map[level] || 'info'
}



async function loadCustomers() {
  loading.value = true
  try {
    const res: any = await getCustomerList()
    customers.value = res.data || []
  } catch {
    ElMessage.error('获取客户列表失败')
  } finally {
    loading.value = false
  }
}

async function loadCategories() {
  try {
    const res: any = await getCustomerCategoryList()
    categories.value = res.data || []
  } catch {
    ElMessage.error('获取客户分类失败')
  }
}

async function loadRegions() {
  try {
    const res: any = await getRegionList()
    regions.value = res.data || []
  } catch {
    ElMessage.error('获取区域列表失败')
  }
}

function openDialog(row?: CustomerItem) {
  isEdit.value = !!row
  if (row) {
    currentId.value = row.id
    form.customer_code = row.customer_code
    form.customer_name = row.customer_name
    form.category_id = row.category_id
    form.region_id = row.region_id
    form.contact_person = row.contact_person
    form.contact_phone = row.contact_phone
    form.customer_level = row.customer_level
    form.status = row.status
    form.remark = row.remark
  } else {
    currentId.value = 0
  }
  dialogVisible.value = true
}

function resetForm() {
  form.customer_code = ''
  form.customer_name = ''
  form.category_id = null as unknown as number
  form.region_id = null as unknown as number
  form.contact_person = ''
  form.contact_phone = ''
  form.customer_level = 'B'
  form.status = 1
  form.remark = ''
  formRef.value?.resetFields()
}

async function handleSubmit() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  submitLoading.value = true
  try {
    if (isEdit.value) {
      await updateCustomer(currentId.value, { ...form })
      ElMessage.success('修改成功')
    } else {
      await createCustomer({ ...form })
      ElMessage.success('新增成功')
    }
    dialogVisible.value = false
    loadCustomers()
  } catch {
  } finally {
    submitLoading.value = false
  }
}

async function handleDelete(row: CustomerItem) {
  try {
    await ElMessageBox.confirm(`确认删除客户「${row.customer_name}」？`, '提示', { type: 'warning' })
    await deleteCustomer(row.id)
    ElMessage.success('删除成功')
    loadCustomers()
  } catch {
  }
}

onMounted(() => {
  loadCustomers()
  loadCategories()
  loadRegions()
})
</script>

<style scoped>
.customer-container {
  padding: 20px;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
</style>
