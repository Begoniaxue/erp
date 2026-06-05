<template>
  <div class="warning-container">
    <div class="toolbar">
      <el-input
        v-model="searchKey"
        placeholder="搜索物料名称"
        clearable
        style="width: 240px"
        :prefix-icon="Search"
        @clear="loadWarnings"
        @keyup.enter="loadWarnings"
      />
      <el-select v-model="searchWarningType" placeholder="选择预警类型" clearable style="width: 180px; margin-left: 10px">
        <el-option label="缺货预警" value="缺货预警" />
        <el-option label="低于下限" value="低于下限" />
        <el-option label="高于上限" value="高于上限" />
        <el-option label="积压预警" value="积压预警" />
      </el-select>
      <el-button type="primary" :icon="Search" @click="loadWarnings">查询</el-button>
    </div>

    <div class="warning-stats">
      <el-row :gutter="20">
        <el-col :span="6">
          <el-card shadow="hover" class="stat-card danger" @click="filterByType('缺货预警')">
            <div class="stat-content">
              <div class="stat-icon">
                <el-icon :size="40"><CircleClose /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ stats.outOfStock }}</div>
                <div class="stat-label">缺货预警</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card shadow="hover" class="stat-card warning" @click="filterByType('低于下限')">
            <div class="stat-content">
              <div class="stat-icon">
                <el-icon :size="40"><Bottom /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ stats.belowMin }}</div>
                <div class="stat-label">低于下限</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card shadow="hover" class="stat-card info" @click="filterByType('高于上限')">
            <div class="stat-content">
              <div class="stat-icon">
                <el-icon :size="40"><Top /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ stats.aboveMax }}</div>
                <div class="stat-label">高于上限</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card shadow="hover" class="stat-card primary" @click="filterByType('积压预警')">
            <div class="stat-content">
              <div class="stat-icon">
                <el-icon :size="40"><Warning /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ stats.overstock }}</div>
                <div class="stat-label">积压预警</div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <el-table :data="filteredWarnings" border stripe row-key="id" v-loading="loading">
      <el-table-column prop="material_code" label="物料编码" width="140" />
      <el-table-column prop="material_name" label="物料名称" min-width="180" />
      <el-table-column prop="stock_quantity" label="当前库存" width="120" align="right">
        <template #default="{ row }">
          <span :class="getQuantityClass(row.warning_type)">{{ row.stock_quantity }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="min_stock" label="库存下限" width="120" align="right" />
      <el-table-column prop="max_stock" label="库存上限" width="120" align="right" />
      <el-table-column prop="safe_stock" label="安全库存" width="120" align="right" />
      <el-table-column prop="warning_type" label="预警类型" width="140" align="center">
        <template #default="{ row }">
          <el-tag :type="getWarningTypeTag(row.warning_type)">{{ row.warning_type }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="warning_time" label="预警时间" width="180" align="center" />
      <el-table-column label="操作" width="180" align="center" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click="handleView(row)">查看</el-button>
          <el-button link type="success" @click="handleProcess(row)">处理</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog
      v-model="processVisible"
      title="处理预警"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form ref="processFormRef" :model="processForm" :rules="processRules" label-width="100px">
        <el-form-item label="处理方式" prop="process_type">
          <el-select v-model="processForm.process_type" placeholder="请选择处理方式" style="width: 100%">
            <el-option label="采购补货" value="purchase" />
            <el-option label="调拨调整" value="transfer" />
            <el-option label="促销出库" value="promotion" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="处理备注" prop="process_remark">
          <el-input v-model="processForm.process_remark" type="textarea" :rows="3" placeholder="请输入处理备注" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="processVisible = false">取消</el-button>
        <el-button type="primary" :loading="processLoading" @click="submitProcess">确认处理</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { Search, Warning, CircleClose, Bottom, Top } from '@element-plus/icons-vue'
import {
  getStockWarningList,
  handleStockWarning
} from '@/api/inventory'

interface WarningItem {
  id: number
  material_id: number
  material_code: string
  material_name: string
  stock_quantity: number
  min_stock: number
  max_stock: number
  safe_stock: number
  warning_type: string
  warning_time: string
  status: number
}

const loading = ref(false)
const processLoading = ref(false)
const processVisible = ref(false)
const searchKey = ref('')
const searchWarningType = ref('')
const currentWarningId = ref(0)

const warnings = ref<WarningItem[]>([])

const processFormRef = ref<FormInstance>()

const processForm = reactive({
  process_type: '',
  process_remark: ''
})

const processRules: FormRules = {
  process_type: [{ required: true, message: '请选择处理方式', trigger: 'change' }],
  process_remark: [{ required: true, message: '请输入处理备注', trigger: 'blur' }]
}

const stats = computed(() => ({
  outOfStock: warnings.value.filter(w => w.warning_type === '缺货预警').length,
  belowMin: warnings.value.filter(w => w.warning_type === '低于下限').length,
  aboveMax: warnings.value.filter(w => w.warning_type === '高于上限').length,
  overstock: warnings.value.filter(w => w.warning_type === '积压预警').length
}))

const filteredWarnings = computed(() => {
  let result = warnings.value
  if (searchKey.value) {
    result = result.filter(w => w.material_name.includes(searchKey.value))
  }
  if (searchWarningType.value) {
    result = result.filter(w => w.warning_type === searchWarningType.value)
  }
  return result
})

function getQuantityClass(type: string): string {
  const map: Record<string, string> = {
    '缺货预警': 'text-danger',
    '低于下限': 'text-warning',
    '高于上限': 'text-info',
    '积压预警': 'text-primary'
  }
  return map[type] || ''
}

function getWarningTypeTag(type: string): 'primary' | 'success' | 'warning' | 'info' | 'danger' {
  const map: Record<string, 'primary' | 'success' | 'warning' | 'info' | 'danger'> = {
    '缺货预警': 'danger',
    '低于下限': 'warning',
    '高于上限': 'info',
    '积压预警': 'primary'
  }
  return map[type] || 'info'
}

async function loadWarnings() {
  loading.value = true
  try {
    const params: any = {}
    if (searchKey.value) params.keyword = searchKey.value
    if (searchWarningType.value) params.warning_type = searchWarningType.value
    const res: any = await getStockWarningList(params)
    warnings.value = res.data || []
  } catch {
    ElMessage.error('获取预警列表失败')
  } finally {
    loading.value = false
  }
}

function filterByType(type: string) {
  searchWarningType.value = searchWarningType.value === type ? '' : type
  loadWarnings()
}

function handleView(row: WarningItem) {
  ElMessageBox.alert(
    `物料：${row.material_name}\n当前库存：${row.stock_quantity}\n下限：${row.min_stock}\n上限：${row.max_stock}\n安全库存：${row.safe_stock}\n预警类型：${row.warning_type}`,
    '预警详情',
    { type: 'info' }
  )
}

function handleProcess(row: WarningItem) {
  currentWarningId.value = row.id
  processForm.process_type = ''
  processForm.process_remark = ''
  processVisible.value = true
}

async function submitProcess() {
  const valid = await processFormRef.value?.validate().catch(() => false)
  if (!valid) return

  processLoading.value = true
  try {
    await handleStockWarning(currentWarningId.value, { ...processForm })
    ElMessage.success('处理成功')
    processVisible.value = false
    loadWarnings()
  } catch {
  } finally {
    processLoading.value = false
  }
}

onMounted(() => {
  loadWarnings()
})
</script>

<style scoped>
.warning-container {
  padding: 20px;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.warning-stats {
  margin-bottom: 20px;
}

.stat-card {
  cursor: pointer;
  transition: all 0.3s;
}

.stat-card:hover {
  transform: translateY(-2px);
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.05);
}

.stat-card.danger .stat-icon {
  color: #f56c6c;
  background: rgba(245, 108, 108, 0.1);
}

.stat-card.warning .stat-icon {
  color: #e6a23c;
  background: rgba(230, 162, 60, 0.1);
}

.stat-card.info .stat-icon {
  color: #909399;
  background: rgba(144, 147, 153, 0.1);
}

.stat-card.primary .stat-icon {
  color: #409eff;
  background: rgba(64, 158, 255, 0.1);
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  line-height: 1.2;
}

.stat-card.danger .stat-value {
  color: #f56c6c;
}

.stat-card.warning .stat-value {
  color: #e6a23c;
}

.stat-card.info .stat-value {
  color: #909399;
}

.stat-card.primary .stat-value {
  color: #409eff;
}

.stat-label {
  font-size: 14px;
  color: #606266;
  margin-top: 4px;
}

.text-danger {
  color: #f56c6c;
  font-weight: bold;
}

.text-warning {
  color: #e6a23c;
  font-weight: bold;
}

.text-info {
  color: #909399;
  font-weight: bold;
}

.text-primary {
  color: #409eff;
  font-weight: bold;
}
</style>
