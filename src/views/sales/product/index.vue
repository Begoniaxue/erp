<template>
  <div class="product-container">
    <div class="toolbar">
      <el-input
        v-model="searchKey"
        placeholder="搜索产品名称/编码"
        clearable
        style="width: 240px"
        :prefix-icon="Search"
        @clear="loadProducts"
        @keyup.enter="loadProducts"
      />
      <el-button type="primary" :icon="Plus" @click="openDialog()">新增产品</el-button>
    </div>

    <el-table :data="filteredProducts" border stripe row-key="id" v-loading="loading">
      <el-table-column prop="product_code" label="产品编码" width="140" />
      <el-table-column prop="product_name" label="产品名称" min-width="180" />
      <el-table-column prop="specification" label="规格" width="120" />
      <el-table-column prop="unit" label="单位" width="80" align="center" />
      <el-table-column prop="stock_quantity" label="库存数量" width="120" align="right" />
      <el-table-column prop="sale_price" label="销售价格" width="120" align="right">
        <template #default="{ row }">¥{{ row.sale_price }}</template>
      </el-table-column>
      <el-table-column prop="status" label="状态" width="100" align="center">
        <template #default="{ row }">
          <el-tag :type="row.status === 1 ? 'success' : 'danger'">
            {{ row.status === 1 ? '启用' : '停用' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="180" align="center" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" :icon="Edit" @click="openDialog(row)">编辑</el-button>
          <el-button link type="danger" :icon="Delete" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑产品' : '新增产品'"
      width="500px"
      :close-on-click-modal="false"
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="产品编码" prop="product_code">
          <el-input v-model="form.product_code" placeholder="请输入产品编码" />
        </el-form-item>
        <el-form-item label="产品名称" prop="product_name">
          <el-input v-model="form.product_name" placeholder="请输入产品名称" />
        </el-form-item>
        <el-form-item label="规格" prop="specification">
          <el-input v-model="form.specification" placeholder="请输入规格" />
        </el-form-item>
        <el-form-item label="单位" prop="unit">
          <el-input v-model="form.unit" placeholder="请输入单位" />
        </el-form-item>
        <el-form-item label="库存数量" prop="stock_quantity">
          <el-input-number v-model="form.stock_quantity" :min="0" controls-position="right" style="width: 100%" />
        </el-form-item>
        <el-form-item label="销售价格" prop="sale_price">
          <el-input-number v-model="form.sale_price" :min="0" :precision="2" controls-position="right" style="width: 100%" />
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
  getSalesProductList,
  createSalesProduct,
  updateSalesProduct,
  deleteSalesProduct
} from '@/api/sales'

interface ProductItem {
  id: number
  product_code: string
  product_name: string
  specification: string
  unit: string
  stock_quantity: number
  sale_price: number
  status: number
}

const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)
const searchKey = ref('')
const currentId = ref(0)

const products = ref<ProductItem[]>([])
const formRef = ref<FormInstance>()

const form = reactive({
  product_code: '',
  product_name: '',
  specification: '',
  unit: '',
  stock_quantity: 0,
  sale_price: 0,
  status: 1,
})

const rules: FormRules = {
  product_code: [{ required: true, message: '请输入产品编码', trigger: 'blur' }],
  product_name: [{ required: true, message: '请输入产品名称', trigger: 'blur' }],
}

const filteredProducts = computed(() => {
  if (!searchKey.value) return products.value
  return products.value.filter(p => 
    p.product_name.includes(searchKey.value) || p.product_code.includes(searchKey.value)
  )
})

async function loadProducts() {
  loading.value = true
  try {
    const res: any = await getSalesProductList()
    products.value = res.data || []
  } catch {
    ElMessage.error('获取产品列表失败')
  } finally {
    loading.value = false
  }
}

function openDialog(row?: ProductItem) {
  isEdit.value = !!row
  if (row) {
    currentId.value = row.id
    form.product_code = row.product_code
    form.product_name = row.product_name
    form.specification = row.specification
    form.unit = row.unit
    form.stock_quantity = row.stock_quantity
    form.sale_price = row.sale_price
    form.status = row.status
  } else {
    currentId.value = 0
  }
  dialogVisible.value = true
}

function resetForm() {
  form.product_code = ''
  form.product_name = ''
  form.specification = ''
  form.unit = ''
  form.stock_quantity = 0
  form.sale_price = 0
  form.status = 1
  formRef.value?.resetFields()
}

async function handleSubmit() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  submitLoading.value = true
  try {
    if (isEdit.value) {
      await updateSalesProduct(currentId.value, { ...form })
      ElMessage.success('修改成功')
    } else {
      await createSalesProduct({ ...form })
      ElMessage.success('新增成功')
    }
    dialogVisible.value = false
    loadProducts()
  } catch {
  } finally {
    submitLoading.value = false
  }
}

async function handleDelete(row: ProductItem) {
  try {
    await ElMessageBox.confirm(`确认删除产品「${row.product_name}」？`, '提示', { type: 'warning' })
    await deleteSalesProduct(row.id)
    ElMessage.success('删除成功')
    loadProducts()
  } catch {
  }
}

onMounted(() => {
  loadProducts()
})
</script>

<style scoped>
.product-container {
  padding: 20px;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
</style>
