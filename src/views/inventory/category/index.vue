<template>
  <div class="category-container">
    <div class="toolbar">
      <el-input
        v-model="searchKey"
        placeholder="搜索分类名称"
        clearable
        style="width: 240px"
        :prefix-icon="Search"
        @clear="loadCategories"
        @keyup.enter="loadCategories"
      />
      <el-button type="primary" :icon="Plus" @click="openDialog()">新增分类</el-button>
    </div>

    <el-table
      :data="filteredCategories"
      border
      stripe
      row-key="id"
      :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
      v-loading="loading"
      default-expand-all
    >
      <el-table-column prop="category_code" label="分类编码" width="140" />
      <el-table-column prop="category_name" label="分类名称" min-width="200" />
      <el-table-column prop="parent_name" label="上级分类" width="140" />
      <el-table-column prop="sort" label="排序" width="80" align="center" />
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
          <el-button link type="success" :icon="Plus" @click="openDialog(null, row.id)">新增子级</el-button>
          <el-button link type="danger" :icon="Delete" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑分类' : '新增分类'"
      width="500px"
      :close-on-click-modal="false"
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="分类编码" prop="category_code">
          <el-input v-model="form.category_code" placeholder="请输入分类编码" />
        </el-form-item>
        <el-form-item label="分类名称" prop="category_name">
          <el-input v-model="form.category_name" placeholder="请输入分类名称" />
        </el-form-item>
        <el-form-item label="上级分类" prop="parent_id">
          <el-select v-model="form.parent_id" placeholder="请选择上级分类（根级不选）" clearable style="width: 100%">
            <el-option
              v-for="cat in categoryOptions"
              :key="cat.id"
              :label="cat.category_name"
              :value="cat.id"
              :disabled="isEdit && cat.id === currentId"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="排序" prop="sort">
          <el-input-number v-model="form.sort" :min="0" style="width: 100%" />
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
  getMaterialCategoryList,
  createMaterialCategory,
  updateMaterialCategory,
  deleteMaterialCategory
} from '@/api/inventory'

interface CategoryItem {
  id: number
  category_code: string
  category_name: string
  parent_id: number | null
  parent_name: string
  sort: number
  status: number
  children?: CategoryItem[]
}

const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)
const searchKey = ref('')
const currentId = ref(0)

const categories = ref<CategoryItem[]>([])

const formRef = ref<FormInstance>()

const form = reactive({
  category_code: '',
  category_name: '',
  parent_id: null as number | null,
  sort: 0,
  status: 1
})

const rules: FormRules = {
  category_code: [{ required: true, message: '请输入分类编码', trigger: 'blur' }],
  category_name: [{ required: true, message: '请输入分类名称', trigger: 'blur' }]
}

function buildTree(list: CategoryItem[]): CategoryItem[] {
  const map = new Map<number, CategoryItem>()
  const roots: CategoryItem[] = []

  list.forEach(item => {
    map.set(item.id, { ...item, children: [] })
  })

  list.forEach(item => {
    const node = map.get(item.id)!
    if (item.parent_id && map.has(item.parent_id)) {
      const parent = map.get(item.parent_id)!
      parent.children = parent.children || []
      parent.children.push(node)
    } else {
      roots.push(node)
    }
  })

  return roots
}

const treeCategories = computed(() => buildTree(categories.value))

const filteredCategories = computed(() => {
  if (!searchKey.value) return treeCategories.value

  function filterTree(nodes: CategoryItem[]): CategoryItem[] {
    const result: CategoryItem[] = []
    for (const node of nodes) {
      const filteredChildren = node.children && node.children.length > 0 ? filterTree(node.children) : []
      if (node.category_name.includes(searchKey.value) || filteredChildren.length > 0) {
        result.push({ ...node, children: filteredChildren })
      }
    }
    return result
  }

  return filterTree(treeCategories.value)
})

const categoryOptions = computed(() => {
  const options: { id: number; category_name: string }[] = []

  function traverse(nodes: CategoryItem[], level = 0) {
    nodes.forEach(node => {
      options.push({
        id: node.id,
        category_name: '　'.repeat(level) + node.category_name
      })
      if (node.children) {
        traverse(node.children, level + 1)
      }
    })
  }

  traverse(treeCategories.value)
  return options
})

async function loadCategories() {
  loading.value = true
  try {
    const res: any = await getMaterialCategoryList()
    categories.value = res.data || []
  } catch {
    ElMessage.error('获取分类列表失败')
  } finally {
    loading.value = false
  }
}

function openDialog(row?: CategoryItem | null, parentId?: number) {
  isEdit.value = !!row
  if (row) {
    currentId.value = row.id
    form.category_code = row.category_code
    form.category_name = row.category_name
    form.parent_id = row.parent_id
    form.sort = row.sort
    form.status = row.status
  } else {
    currentId.value = 0
    form.parent_id = parentId || null
  }
  dialogVisible.value = true
}

function resetForm() {
  form.category_code = ''
  form.category_name = ''
  form.parent_id = null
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
      await updateMaterialCategory(currentId.value, { ...form })
      ElMessage.success('修改成功')
    } else {
      await createMaterialCategory({ ...form })
      ElMessage.success('新增成功')
    }
    dialogVisible.value = false
    loadCategories()
  } catch {
  } finally {
    submitLoading.value = false
  }
}

async function handleDelete(row: CategoryItem) {
  try {
    await ElMessageBox.confirm(`确认删除分类「${row.category_name}」？删除后其子分类也将被删除。`, '提示', { type: 'warning' })
    await deleteMaterialCategory(row.id)
    ElMessage.success('删除成功')
    loadCategories()
  } catch {
  }
}

onMounted(() => {
  loadCategories()
})
</script>

<style scoped>
.category-container {
  padding: 20px;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
</style>
