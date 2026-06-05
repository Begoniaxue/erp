<template>
  <div class="material-container">
    <div class="toolbar">
      <el-input
        v-model="searchKey"
        placeholder="搜索物料名称"
        clearable
        style="width: 240px"
        :prefix-icon="Search"
        @clear="loadMaterials"
        @keyup.enter="loadMaterials"
      />
      <el-select v-model="searchCategoryId" placeholder="选择分类" clearable style="width: 180px; margin-left: 10px">
        <el-option
          v-for="cat in categoryOptions"
          :key="cat.id"
          :label="cat.category_name"
          :value="cat.id"
        />
      </el-select>
      <el-select v-model="searchType" placeholder="选择类型" clearable style="width: 150px; margin-left: 10px">
        <el-option label="原材料" value="原材料" />
        <el-option label="半成品" value="半成品" />
        <el-option label="成品" value="成品" />
      </el-select>
      <el-button type="primary" :icon="Plus" @click="openDialog()">新增物料</el-button>
    </div>

    <el-table :data="filteredMaterials" border stripe row-key="id" v-loading="loading">
      <el-table-column prop="material_code" label="物料编码" width="140" />
      <el-table-column prop="material_name" label="物料名称" min-width="180" />
      <el-table-column prop="category_name" label="物料分类" width="120" />
      <el-table-column prop="specification" label="规格型号" width="140" />
      <el-table-column prop="unit" label="单位" width="80" align="center" />
      <el-table-column prop="material_type" label="物料类型" width="100" align="center">
        <template #default="{ row }">
          <el-tag :type="getMaterialTypeTag(row.material_type)">{{ row.material_type }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="cost_price" label="成本价" width="100" align="right">
        <template #default="{ row }">{{ row.cost_price?.toFixed(2) }}</template>
      </el-table-column>
      <el-table-column prop="sale_price" label="销售价" width="100" align="right">
        <template #default="{ row }">{{ row.sale_price?.toFixed(2) }}</template>
      </el-table-column>
      <el-table-column prop="min_stock" label="库存下限" width="100" align="right" />
      <el-table-column prop="max_stock" label="库存上限" width="100" align="right" />
      <el-table-column prop="safe_stock" label="安全库存" width="100" align="right" />
      <el-table-column prop="bar_code" label="条码" width="140" />
      <el-table-column prop="status" label="状态" width="100" align="center">
        <template #default="{ row }">
          <el-tag :type="row.status === 1 ? 'success' : 'danger'">
            {{ row.status === 1 ? '启用' : '停用' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="240" align="center" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" :icon="Edit" @click="openDialog(row)">编辑</el-button>
          <el-button link :type="row.status === 1 ? 'warning' : 'success'" @click="handleToggleStatus(row)">
            {{ row.status === 1 ? '停用' : '启用' }}
          </el-button>
          <el-button link type="danger" :icon="Delete" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑物料' : '新增物料'"
      width="700px"
      :close-on-click-modal="false"
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="物料编码" prop="material_code">
              <el-input v-model="form.material_code" placeholder="请输入物料编码" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="物料名称" prop="material_name">
              <el-input v-model="form.material_name" placeholder="请输入物料名称" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="物料分类" prop="category_id">
              <el-select v-model="form.category_id" placeholder="请选择分类" style="width: 100%">
                <el-option
                  v-for="cat in categoryOptions"
                  :key="cat.id"
                  :label="cat.category_name"
                  :value="cat.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="物料类型" prop="material_type">
              <el-select v-model="form.material_type" placeholder="请选择类型" style="width: 100%">
                <el-option label="原材料" value="原材料" />
                <el-option label="半成品" value="半成品" />
                <el-option label="成品" value="成品" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="规格型号" prop="specification">
              <el-input v-model="form.specification" placeholder="请输入规格型号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="单位" prop="unit">
              <el-input v-model="form.unit" placeholder="请输入单位" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="成本价" prop="cost_price">
              <el-input-number v-model="form.cost_price" :min="0" :precision="2" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="销售价" prop="sale_price">
              <el-input-number v-model="form.sale_price" :min="0" :precision="2" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="库存下限" prop="min_stock">
              <el-input-number v-model="form.min_stock" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="库存上限" prop="max_stock">
              <el-input-number v-model="form.max_stock" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="安全库存" prop="safe_stock">
              <el-input-number v-model="form.safe_stock" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="默认仓库" prop="default_warehouse_id">
              <el-select v-model="form.default_warehouse_id" placeholder="请选择默认仓库" clearable style="width: 100%">
                <el-option
                  v-for="wh in warehouses"
                  :key="wh.id"
                  :label="wh.warehouse_name"
                  :value="wh.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="默认库位" prop="default_location_id">
              <el-select v-model="form.default_location_id" placeholder="请选择默认库位" clearable style="width: 100%">
                <el-option
                  v-for="loc in locations"
                  :key="loc.id"
                  :label="loc.location_name"
                  :value="loc.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="条码" prop="bar_code">
          <el-input v-model="form.bar_code" placeholder="请输入条码" />
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" type="textarea" :rows="2" placeholder="请输入备注" />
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
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { Search, Plus, Edit, Delete } from '@element-plus/icons-vue'
import {
  getMaterialList,
  createMaterial,
  updateMaterial,
  updateMaterialStatus,
  deleteMaterial,
  getMaterialCategoryList,
  getWarehouseList,
  getWarehouseLocationList
} from '@/api/inventory'

interface MaterialItem {
  id: number
  material_code: string
  material_name: string
  category_id: number
  category_name: string
  specification: string
  unit: string
  material_type: string
  cost_price: number
  sale_price: number
  min_stock: number
  max_stock: number
  safe_stock: number
  default_warehouse_id: number | null
  default_location_id: number | null
  bar_code: string
  remark: string
  status: number
}

interface CategoryOption {
  id: number
  category_name: string
  children?: CategoryOption[]
}

interface WarehouseItem {
  id: number
  warehouse_name: string
}

interface LocationItem {
  id: number
  location_name: string
}

const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)
const searchKey = ref('')
const searchCategoryId = ref<number | null>(null)
const searchType = ref('')
const currentId = ref(0)

const materials = ref<MaterialItem[]>([])
const categories = ref<CategoryOption[]>([])
const warehouses = ref<WarehouseItem[]>([])
const locations = ref<LocationItem[]>([])

const formRef = ref<FormInstance>()

const form = reactive({
  material_code: '',
  material_name: '',
  category_id: null as unknown as number,
  specification: '',
  unit: '',
  material_type: '',
  cost_price: 0,
  sale_price: 0,
  min_stock: 0,
  max_stock: 0,
  safe_stock: 0,
  default_warehouse_id: null as number | null,
  default_location_id: null as number | null,
  bar_code: '',
  remark: '',
  status: 1
})

const rules: FormRules = {
  material_code: [{ required: true, message: '请输入物料编码', trigger: 'blur' }],
  material_name: [{ required: true, message: '请输入物料名称', trigger: 'blur' }],
  category_id: [{ required: true, message: '请选择物料分类', trigger: 'change' }],
  material_type: [{ required: true, message: '请选择物料类型', trigger: 'change' }],
  unit: [{ required: true, message: '请输入单位', trigger: 'blur' }]
}

function flattenCategories(cats: CategoryOption[], level = 0): CategoryOption[] {
  const result: CategoryOption[] = []
  cats.forEach(cat => {
    result.push({
      id: cat.id,
      category_name: '　'.repeat(level) + cat.category_name
    })
    if (cat.children) {
      result.push(...flattenCategories(cat.children, level + 1))
    }
  })
  return result
}

const categoryOptions = computed(() => flattenCategories(categories.value))

const filteredMaterials = computed(() => {
  let result = materials.value
  if (searchKey.value) {
    result = result.filter(m => m.material_name.includes(searchKey.value))
  }
  if (searchCategoryId.value) {
    result = result.filter(m => m.category_id === searchCategoryId.value)
  }
  if (searchType.value) {
    result = result.filter(m => m.material_type === searchType.value)
  }
  return result
})

function getMaterialTypeTag(type: string): 'primary' | 'success' | 'warning' | 'info' | 'danger' {
  const map: Record<string, 'primary' | 'success' | 'warning' | 'info' | 'danger'> = {
    '原材料': 'primary',
    '半成品': 'warning',
    '成品': 'success'
  }
  return map[type] || 'info'
}

async function loadMaterials() {
  loading.value = true
  try {
    const res: any = await getMaterialList()
    materials.value = res.data || []
  } catch {
    ElMessage.error('获取物料列表失败')
  } finally {
    loading.value = false
  }
}

async function loadCategories() {
  try {
    const res: any = await getMaterialCategoryList()
    const list = res.data || []

    function buildTree(list: any[]): CategoryOption[] {
      const map = new Map<number, CategoryOption>()
      const roots: CategoryOption[] = []
      list.forEach(item => {
        map.set(item.id, { ...item, children: [] })
      })
      list.forEach(item => {
        const node = map.get(item.id)!
        if (item.parent_id && map.has(item.parent_id)) {
          map.get(item.parent_id)!.children!.push(node)
        } else {
          roots.push(node)
        }
      })
      return roots
    }

    categories.value = buildTree(list)
  } catch {
    ElMessage.error('获取分类列表失败')
  }
}

async function loadWarehouses() {
  try {
    const res: any = await getWarehouseList()
    warehouses.value = res.data || []
  } catch {
    ElMessage.error('获取仓库列表失败')
  }
}

async function loadLocations() {
  try {
    const res: any = await getWarehouseLocationList()
    locations.value = res.data || []
  } catch {
    ElMessage.error('获取库位列表失败')
  }
}

function openDialog(row?: MaterialItem) {
  isEdit.value = !!row
  if (row) {
    currentId.value = row.id
    form.material_code = row.material_code
    form.material_name = row.material_name
    form.category_id = row.category_id
    form.specification = row.specification
    form.unit = row.unit
    form.material_type = row.material_type
    form.cost_price = row.cost_price
    form.sale_price = row.sale_price
    form.min_stock = row.min_stock
    form.max_stock = row.max_stock
    form.safe_stock = row.safe_stock
    form.default_warehouse_id = row.default_warehouse_id
    form.default_location_id = row.default_location_id
    form.bar_code = row.bar_code
    form.remark = row.remark
    form.status = row.status
  } else {
    currentId.value = 0
  }
  dialogVisible.value = true
}

function resetForm() {
  form.material_code = ''
  form.material_name = ''
  form.category_id = null as unknown as number
  form.specification = ''
  form.unit = ''
  form.material_type = ''
  form.cost_price = 0
  form.sale_price = 0
  form.min_stock = 0
  form.max_stock = 0
  form.safe_stock = 0
  form.default_warehouse_id = null
  form.default_location_id = null
  form.bar_code = ''
  form.remark = ''
  form.status = 1
  formRef.value?.resetFields()
}

async function handleSubmit() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  submitLoading.value = true
  try {
    if (isEdit.value) {
      await updateMaterial(currentId.value, { ...form })
      ElMessage.success('修改成功')
    } else {
      await createMaterial({ ...form })
      ElMessage.success('新增成功')
    }
    dialogVisible.value = false
    loadMaterials()
  } catch {
  } finally {
    submitLoading.value = false
  }
}

async function handleToggleStatus(row: MaterialItem) {
  const newStatus = row.status === 1 ? 0 : 1
  const action = newStatus === 1 ? '启用' : '停用'
  try {
    await ElMessageBox.confirm(`确认${action}物料「${row.material_name}」？`, '提示', { type: 'warning' })
    await updateMaterialStatus(row.id, newStatus)
    ElMessage.success(`${action}成功`)
    loadMaterials()
  } catch {
  }
}

async function handleDelete(row: MaterialItem) {
  try {
    await ElMessageBox.confirm(`确认删除物料「${row.material_name}」？`, '提示', { type: 'warning' })
    await deleteMaterial(row.id)
    ElMessage.success('删除成功')
    loadMaterials()
  } catch {
  }
}

onMounted(() => {
  loadMaterials()
  loadCategories()
  loadWarehouses()
  loadLocations()
})
</script>

<style scoped>
.material-container {
  padding: 20px;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
</style>
