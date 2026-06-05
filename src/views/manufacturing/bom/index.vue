<template>
  <div class="bom-container">
    <div class="toolbar">
      <el-input
        v-model="searchKey"
        placeholder="搜索BOM名称/产品名称"
        clearable
        style="width: 240px"
        :prefix-icon="Search"
        @clear="loadBoms"
        @keyup.enter="loadBoms"
      />
      <el-button type="primary" :icon="Plus" @click="openDialog()">新增BOM</el-button>
    </div>

    <el-table :data="filteredBoms" border stripe row-key="id" v-loading="loading">
      <el-table-column prop="bom_code" label="BOM编码" width="140" />
      <el-table-column prop="bom_name" label="BOM名称" min-width="180" />
      <el-table-column prop="product_name" label="产品名称" min-width="180" />
      <el-table-column prop="specification" label="规格型号" width="140" />
      <el-table-column prop="unit" label="单位" width="80" align="center" />
      <el-table-column prop="quantity" label="数量" width="100" align="right" />
      <el-table-column prop="version" label="版本" width="100" align="center" />
      <el-table-column prop="is_default" label="默认BOM" width="100" align="center">
        <template #default="{ row }">
          <el-tag :type="row.is_default === 1 ? 'success' : 'info'">
            {{ row.is_default === 1 ? '是' : '否' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="status" label="状态" width="100" align="center">
        <template #default="{ row }">
          <el-tag :type="row.status === 1 ? 'success' : 'danger'">
            {{ row.status === 1 ? '启用' : '停用' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="280" align="center" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" :icon="View" @click="viewTree(row)">查看结构</el-button>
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
      :title="isEdit ? '编辑BOM' : '新增BOM'"
      width="900px"
      :close-on-click-modal="false"
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="BOM编码" prop="bom_code">
              <el-input v-model="form.bom_code" placeholder="请输入BOM编码" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="BOM名称" prop="bom_name">
              <el-input v-model="form.bom_name" placeholder="请输入BOM名称" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="产品" prop="product_id">
              <el-select v-model="form.product_id" placeholder="请选择产品" style="width: 100%" filterable @change="handleProductChange">
                <el-option
                  v-for="m in materials"
                  :key="m.id"
                  :label="m.material_name"
                  :value="m.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="规格型号" prop="specification">
              <el-input v-model="form.specification" placeholder="请输入规格型号" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="单位" prop="unit">
              <el-input v-model="form.unit" placeholder="请输入单位" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="数量" prop="quantity">
              <el-input-number v-model="form.quantity" :min="0" :precision="2" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="版本" prop="version">
              <el-input v-model="form.version" placeholder="如：V1.0" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="默认BOM" prop="is_default">
              <el-radio-group v-model="form.is_default">
                <el-radio :value="1">是</el-radio>
                <el-radio :value="0">否</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态" prop="status">
              <el-radio-group v-model="form.status">
                <el-radio :value="1">启用</el-radio>
                <el-radio :value="0">停用</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" type="textarea" :rows="2" placeholder="请输入备注" />
        </el-form-item>

        <el-form-item label="BOM明细">
          <div class="bom-detail-toolbar">
            <span class="detail-title">子件清单</span>
            <el-button type="primary" size="small" :icon="Plus" @click="openItemDialog()">添加子件</el-button>
          </div>
          <el-table :data="form.items" border size="small" :row-key="(row: BomDetailItem) => String(row.id ?? Date.now())">
            <el-table-column prop="level" label="层级" width="100" align="left">
              <template #default="{ row }">
                <span :style="{ paddingLeft: (row.level - 1) * 20 + 'px' }">L{{ row.level }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="material_name" label="物料名称" min-width="160" />
            <el-table-column prop="specification" label="规格型号" width="120" />
            <el-table-column prop="unit" label="单位" width="70" align="center" />
            <el-table-column prop="quantity" label="用量" width="100" align="right">
              <template #default="{ row }">{{ row.quantity?.toFixed(4) }}</template>
            </el-table-column>
            <el-table-column prop="loss_rate" label="损耗率(%)" width="100" align="right">
              <template #default="{ row }">{{ row.loss_rate?.toFixed(2) }}</template>
            </el-table-column>
            <el-table-column prop="parent_name" label="父级物料" width="140" />
            <el-table-column label="操作" width="120" align="center">
              <template #default="{ row, $index }">
                <el-button link type="primary" @click="openItemDialog(row, $index)">编辑</el-button>
                <el-button link type="danger" @click="removeItem($index)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmit">确认</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="itemDialogVisible" :title="isItemEdit ? '编辑子件' : '添加子件'" width="600px">
      <el-form ref="itemFormRef" :model="itemForm" :rules="itemRules" label-width="100px">
        <el-form-item label="父级物料" prop="parent_id">
          <el-select v-model="itemForm.parent_id" placeholder="请选择父级（顶级留空）" clearable style="width: 100%">
            <el-option :key="0" :label="form.product_name + '（产品）'" :value="0" />
            <el-option
              v-for="item in form.items"
              :key="item.id"
              :label="item.material_name"
              :value="item.id as number"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="物料" prop="material_id">
          <el-select v-model="itemForm.material_id" placeholder="请选择物料" style="width: 100%" filterable @change="handleMaterialChange">
            <el-option
              v-for="m in materials"
              :key="m.id"
              :label="m.material_name"
              :value="m.id"
            />
          </el-select>
        </el-form-item>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="规格型号" prop="specification">
              <el-input v-model="itemForm.specification" placeholder="请输入规格型号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="单位" prop="unit">
              <el-input v-model="itemForm.unit" placeholder="请输入单位" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="用量" prop="quantity">
              <el-input-number v-model="itemForm.quantity" :min="0" :precision="4" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="损耗率(%)" prop="loss_rate">
              <el-input-number v-model="itemForm.loss_rate" :min="0" :max="100" :precision="2" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="itemDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleItemSubmit">确认</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="treeVisible" title="BOM树形结构" width="800px">
      <div v-if="currentBom" class="bom-header">
        <el-descriptions :column="3" border size="small">
          <el-descriptions-item label="BOM编码">{{ currentBom.bom_code }}</el-descriptions-item>
          <el-descriptions-item label="BOM名称">{{ currentBom.bom_name }}</el-descriptions-item>
          <el-descriptions-item label="版本">{{ currentBom.version }}</el-descriptions-item>
          <el-descriptions-item label="产品名称">{{ currentBom.product_name }}</el-descriptions-item>
          <el-descriptions-item label="规格型号">{{ currentBom.specification }}</el-descriptions-item>
          <el-descriptions-item label="数量">{{ currentBom.quantity }} {{ currentBom.unit }}</el-descriptions-item>
        </el-descriptions>
      </div>
      <el-tree
        v-if="treeData.length > 0"
        :data="treeData"
        :props="treeProps"
        default-expand-all
        :expand-on-click-node="false"
        style="margin-top: 20px"
      >
        <template #default="{ node, data }">
          <div class="tree-node">
            <span class="node-name">{{ data.label }}</span>
            <span class="node-spec">{{ data.specification }}</span>
            <span class="node-quantity">用量: {{ data.quantity }} {{ data.unit }}</span>
            <span v-if="data.loss_rate > 0" class="node-loss">损耗: {{ data.loss_rate }}%</span>
          </div>
        </template>
      </el-tree>
      <el-empty v-else description="暂无BOM结构数据" />
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { Search, Plus, Edit, Delete, View } from '@element-plus/icons-vue'
import {
  getBomList,
  getBomById,
  getBomTree,
  createBom,
  updateBom,
  updateBomStatus,
  deleteBom
} from '@/api/manufacturing'
import { getMaterialList } from '@/api/inventory'

interface BomItem {
  id: number
  bom_code: string
  bom_name: string
  product_id: number
  product_name: string
  specification: string
  unit: string
  quantity: number
  version: string
  is_default: number
  status: number
  remark: string
}

interface BomDetailItem {
  id?: number
  material_id: number
  material_name: string
  specification: string
  unit: string
  quantity: number
  loss_rate: number
  level: number
  parent_id: number
  parent_name: string
}

interface MaterialItem {
  id: number
  material_name: string
  specification: string
  unit: string
}

interface TreeNode {
  id: number
  label: string
  specification: string
  unit: string
  quantity: number
  loss_rate: number
  children?: TreeNode[]
}

const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const itemDialogVisible = ref(false)
const treeVisible = ref(false)
const isEdit = ref(false)
const isItemEdit = ref(false)
const searchKey = ref('')
const currentId = ref(0)
const currentEditIndex = ref(-1)
const currentBom = ref<BomItem | null>(null)

const boms = ref<BomItem[]>([])
const materials = ref<MaterialItem[]>([])
const treeData = ref<TreeNode[]>([])

const formRef = ref<FormInstance>()
const itemFormRef = ref<FormInstance>()

const form = reactive({
  bom_code: '',
  bom_name: '',
  product_id: null as unknown as number,
  product_name: '',
  specification: '',
  unit: '',
  quantity: 1,
  version: '',
  is_default: 0,
  status: 1,
  remark: '',
  items: [] as BomDetailItem[]
})

const itemForm = reactive({
  id: 0,
  material_id: null as unknown as number,
  material_name: '',
  specification: '',
  unit: '',
  quantity: 0,
  loss_rate: 0,
  level: 1,
  parent_id: 0,
  parent_name: ''
})

const rules: FormRules = {
  bom_code: [{ required: true, message: '请输入BOM编码', trigger: 'blur' }],
  bom_name: [{ required: true, message: '请输入BOM名称', trigger: 'blur' }],
  product_id: [{ required: true, message: '请选择产品', trigger: 'change' }]
}

const itemRules: FormRules = {
  material_id: [{ required: true, message: '请选择物料', trigger: 'change' }],
  quantity: [{ required: true, message: '请输入用量', trigger: 'blur' }]
}

const treeProps = {
  children: 'children',
  label: 'label'
}

const filteredBoms = computed(() => {
  if (!searchKey.value) return boms.value
  return boms.value.filter(s =>
    s.bom_name.includes(searchKey.value) ||
    s.product_name.includes(searchKey.value) ||
    s.bom_code.includes(searchKey.value)
  )
})

async function loadBoms() {
  loading.value = true
  try {
    const res: any = await getBomList()
    boms.value = res.data || []
  } catch {
    ElMessage.error('获取BOM列表失败')
  } finally {
    loading.value = false
  }
}

async function loadMaterials() {
  try {
    const res: any = await getMaterialList()
    materials.value = (res.data || []).filter((m: any) => m.status === 1)
  } catch {
    ElMessage.error('获取物料列表失败')
  }
}

function handleProductChange(id: number) {
  const material = materials.value.find(m => m.id === id)
  if (material) {
    form.product_name = material.material_name
    form.specification = material.specification
    form.unit = material.unit
  }
}

function handleMaterialChange(id: number) {
  const material = materials.value.find(m => m.id === id)
  if (material) {
    itemForm.material_name = material.material_name
    itemForm.specification = material.specification
    itemForm.unit = material.unit
  }
}

function calculateLevel(parentId: number): number {
  if (parentId === 0) return 1
  const parent = form.items.find(item => item.id === parentId)
  if (parent) {
    return parent.level + 1
  }
  return 1
}

function getParentName(parentId: number): string {
  if (parentId === 0) return form.product_name
  const parent = form.items.find(item => item.id === parentId)
  return parent?.material_name || ''
}

function openDialog(row?: BomItem) {
  isEdit.value = !!row
  if (row) {
    currentId.value = row.id
    form.bom_code = row.bom_code
    form.bom_name = row.bom_name
    form.product_id = row.product_id
    form.product_name = row.product_name
    form.specification = row.specification
    form.unit = row.unit
    form.quantity = row.quantity
    form.version = row.version
    form.is_default = row.is_default
    form.status = row.status
    form.remark = row.remark || ''
    form.items = []
  } else {
    currentId.value = 0
  }
  dialogVisible.value = true
}

function openItemDialog(row?: BomDetailItem, index?: number) {
  isItemEdit.value = !!row
  if (row) {
    currentEditIndex.value = index || -1
    itemForm.id = row.id || 0
    itemForm.material_id = row.material_id
    itemForm.material_name = row.material_name
    itemForm.specification = row.specification
    itemForm.unit = row.unit
    itemForm.quantity = row.quantity
    itemForm.loss_rate = row.loss_rate
    itemForm.level = row.level
    itemForm.parent_id = row.parent_id
    itemForm.parent_name = row.parent_name
  } else {
    currentEditIndex.value = -1
    itemForm.id = 0
    itemForm.material_id = null as unknown as number
    itemForm.material_name = ''
    itemForm.specification = ''
    itemForm.unit = ''
    itemForm.quantity = 0
    itemForm.loss_rate = 0
    itemForm.level = 1
    itemForm.parent_id = 0
    itemForm.parent_name = ''
  }
  itemDialogVisible.value = true
}

function handleItemSubmit() {
  itemForm.level = calculateLevel(itemForm.parent_id)
  itemForm.parent_name = getParentName(itemForm.parent_id)

  if (isItemEdit.value && currentEditIndex.value >= 0) {
    form.items[currentEditIndex.value] = { ...itemForm }
    updateChildrenLevel(itemForm.id, itemForm.level)
    ElMessage.success('修改成功')
  } else {
    const newItem: BomDetailItem = {
      ...itemForm,
      id: Date.now()
    }
    form.items.push(newItem)
    ElMessage.success('添加成功')
  }
  itemDialogVisible.value = false
}

function updateChildrenLevel(parentId: number, parentLevel: number) {
  form.items.forEach(item => {
    if (item.parent_id === parentId) {
      item.level = parentLevel + 1
      item.parent_name = getParentName(item.parent_id)
      updateChildrenLevel(item.id!, item.level)
    }
  })
}

function removeItem(index: number) {
  const item = form.items[index]
  const childIds = getChildrenIds(item.id!)
  form.items = form.items.filter((_, i) => i !== index && !childIds.includes(form.items[i].id!))
}

function getChildrenIds(parentId: number): number[] {
  const ids: number[] = []
  form.items.forEach(item => {
    if (item.parent_id === parentId) {
      ids.push(item.id!)
      ids.push(...getChildrenIds(item.id!))
    }
  })
  return ids
}

function resetForm() {
  form.bom_code = ''
  form.bom_name = ''
  form.product_id = null as unknown as number
  form.product_name = ''
  form.specification = ''
  form.unit = ''
  form.quantity = 1
  form.version = ''
  form.is_default = 0
  form.status = 1
  form.remark = ''
  form.items = []
  formRef.value?.resetFields()
}

async function handleSubmit() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  submitLoading.value = true
  try {
    const submitData = {
      bom_code: form.bom_code,
      bom_name: form.bom_name,
      product_id: form.product_id,
      product_name: form.product_name,
      specification: form.specification,
      unit: form.unit,
      quantity: form.quantity,
      version: form.version,
      is_default: form.is_default,
      status: form.status,
      remark: form.remark
    }
    const items = form.items.map(({ id, parent_name, ...rest }) => rest)

    if (isEdit.value) {
      await updateBom(currentId.value, submitData, items)
      ElMessage.success('修改成功')
    } else {
      await createBom(submitData, items)
      ElMessage.success('新增成功')
    }
    dialogVisible.value = false
    loadBoms()
  } catch {
  } finally {
    submitLoading.value = false
  }
}

async function handleToggleStatus(row: BomItem) {
  const newStatus = row.status === 1 ? 0 : 1
  const action = newStatus === 1 ? '启用' : '停用'
  try {
    await ElMessageBox.confirm(`确认${action}BOM「${row.bom_name}」？`, '提示', { type: 'warning' })
    await updateBomStatus(row.id, newStatus)
    ElMessage.success(`${action}成功`)
    loadBoms()
  } catch {
  }
}

async function handleDelete(row: BomItem) {
  try {
    await ElMessageBox.confirm(`确认删除BOM「${row.bom_name}」？`, '提示', { type: 'warning' })
    await deleteBom(row.id)
    ElMessage.success('删除成功')
    loadBoms()
  } catch {
  }
}

async function viewTree(row: BomItem) {
  currentBom.value = row
  treeVisible.value = true
  treeData.value = []
  try {
    const res: any = await getBomTree(row.id)
    treeData.value = res.data || []
  } catch {
    ElMessage.error('获取BOM结构失败')
  }
}

onMounted(() => {
  loadBoms()
  loadMaterials()
})
</script>

<style scoped>
.bom-container {
  padding: 20px;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.bom-detail-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.detail-title {
  font-weight: 600;
  color: #303133;
}

.bom-header {
  margin-bottom: 20px;
}

.tree-node {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 4px 0;
}

.node-name {
  font-weight: 500;
  color: #303133;
}

.node-spec {
  color: #909399;
  font-size: 13px;
}

.node-quantity {
  color: #409eff;
  font-size: 13px;
}

.node-loss {
  color: #e6a23c;
  font-size: 13px;
}
</style>
