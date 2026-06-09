<template>
  <div class="page-container">
    <div class="filter-bar">
      <el-input
        v-model="searchKey"
        placeholder="搜索配置名称"
        clearable
        style="width: 240px"
        :prefix-icon="Search"
        @clear="fetchList"
        @keyup.enter="fetchList"
      />
      <el-select v-model="queryParams.provider_type" placeholder="考勤系统类型" clearable style="width: 160px">
        <el-option label="钉钉" value="dingtalk" />
        <el-option label="企业微信" value="wecom" />
        <el-option label="飞书" value="feishu" />
        <el-option label="自定义API" value="custom" />
      </el-select>
      <el-select v-model="queryParams.status" placeholder="启用状态" clearable style="width: 120px">
        <el-option label="启用" :value="1" />
        <el-option label="禁用" :value="0" />
      </el-select>
      <el-button type="primary" :icon="Search" @click="fetchList">搜索</el-button>
    </div>

    <div class="action-bar">
      <el-button type="primary" :icon="Plus" @click="openDialog()">新增配置</el-button>
    </div>

    <el-table :data="tableData" border stripe row-key="id" v-loading="loading">
      <el-table-column prop="config_name" label="配置名称" min-width="160" />
      <el-table-column prop="provider_type" label="考勤系统" width="120" align="center">
        <template #default="{ row }">
          <el-tag :type="getProviderTagType(row.provider_type)">
            {{ getProviderText(row.provider_type) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="api_url" label="API地址" min-width="220" show-overflow-tooltip />
      <el-table-column prop="sync_interval" label="同步间隔(分钟)" width="140" align="center" />
      <el-table-column label="连接状态" width="100" align="center">
        <template #default="{ row }">
          <el-tag :type="row.is_connected ? 'success' : 'danger'">
            {{ row.is_connected ? '已连接' : '未连接' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="状态" width="100" align="center">
        <template #default="{ row }">
          <el-tag :type="row.status === 1 ? 'success' : 'info'">
            {{ row.status === 1 ? '启用' : '禁用' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="last_sync_time" label="最后同步时间" width="180" :formatter="(row) => formatDateTime(row.last_sync_time)" />
      <el-table-column label="操作" width="240" align="center" fixed="right">
        <template #default="{ row }">
          <el-button link type="success" :icon="Connection" @click="handleTest(row)">测试连接</el-button>
          <el-button link type="primary" :icon="Edit" @click="openDialog(row)">编辑</el-button>
          <el-button link type="danger" :icon="Delete" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-pagination
      v-model:current-page="queryParams.page"
      v-model:page-size="queryParams.pageSize"
      :total="total"
      :page-sizes="[10, 20, 50, 100]"
      layout="total, sizes, prev, pager, next, jumper"
      class="pagination"
      @size-change="fetchList"
      @current-change="fetchList"
    />

    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑考勤配置' : '新增考勤配置'"
      width="600px"
      :close-on-click-modal="false"
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="120px">
        <el-form-item label="配置名称" prop="config_name">
          <el-input v-model="form.config_name" placeholder="请输入配置名称" />
        </el-form-item>
        <el-form-item label="考勤系统" prop="provider_type">
          <el-select v-model="form.provider_type" placeholder="请选择考勤系统" style="width: 100%">
            <el-option label="钉钉" value="dingtalk" />
            <el-option label="企业微信" value="wecom" />
            <el-option label="飞书" value="feishu" />
            <el-option label="自定义API" value="custom" />
          </el-select>
        </el-form-item>
        <el-form-item label="API地址" prop="api_url">
          <el-input v-model="form.api_url" placeholder="请输入API地址" />
        </el-form-item>
        <el-form-item label="AppKey" prop="app_key">
          <el-input v-model="form.app_key" placeholder="请输入AppKey" />
        </el-form-item>
        <el-form-item label="AppSecret" prop="app_secret">
          <el-input
            v-model="form.app_secret"
            type="password"
            show-password
            placeholder="请输入AppSecret"
          />
        </el-form-item>
        <el-form-item label="AccessToken" prop="access_token">
          <el-input
            v-model="form.access_token"
            type="textarea"
            :rows="2"
            placeholder="请输入AccessToken（可选）"
          />
        </el-form-item>
        <el-form-item label="同步间隔" prop="sync_interval">
          <el-input-number v-model="form.sync_interval" :min="5" :max="1440" style="width: 100%" />
          <span style="margin-left: 8px; color: #909399; font-size: 12px">分钟（最小5分钟）</span>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio :value="1">启用</el-radio>
            <el-radio :value="0">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" type="textarea" :rows="3" placeholder="请输入备注" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button :icon="Connection" @click="handleTestCurrent">测试连接</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmit">确认</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { Search, Plus, Edit, Delete, Connection } from '@element-plus/icons-vue'
import { formatDateTime } from '@/utils/date'
import {
  getAttendanceConfigList,
  getAttendanceConfigById,
  createAttendanceConfig,
  updateAttendanceConfig,
  deleteAttendanceConfig,
  testAttendanceConnection
} from '@/api/hr'

interface AttendanceConfigItem {
  id: number
  config_name: string
  provider_type: string
  api_url: string
  app_key: string
  app_secret: string
  access_token: string
  sync_interval: number
  status: number
  is_connected: boolean
  last_sync_time: string
  remark: string
}

const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)
const searchKey = ref('')
const currentId = ref(0)
const total = ref(0)
const tableData = ref<AttendanceConfigItem[]>([])

const formRef = ref<FormInstance>()

const queryParams = reactive({
  provider_type: undefined as string | undefined,
  status: undefined as number | undefined,
  page: 1,
  pageSize: 10
})

const form = reactive({
  config_name: '',
  provider_type: 'dingtalk',
  api_url: '',
  app_key: '',
  app_secret: '',
  access_token: '',
  sync_interval: 30,
  status: 1,
  remark: ''
})

const rules: FormRules = {
  config_name: [{ required: true, message: '请输入配置名称', trigger: 'blur' }],
  provider_type: [{ required: true, message: '请选择考勤系统', trigger: 'change' }],
  api_url: [{ required: true, message: '请输入API地址', trigger: 'blur' }],
  sync_interval: [{ required: true, message: '请输入同步间隔', trigger: 'blur' }]
}

type TagType = 'primary' | 'success' | 'warning' | 'info' | 'danger'

function getProviderTagType(type: string): TagType {
  const map: Record<string, TagType> = {
    dingtalk: 'primary',
    wecom: 'success',
    feishu: 'warning',
    custom: 'info'
  }
  return map[type] || 'info'
}

function getProviderText(type: string): string {
  const map: Record<string, string> = {
    dingtalk: '钉钉',
    wecom: '企业微信',
    feishu: '飞书',
    custom: '自定义API'
  }
  return map[type] || type
}

async function fetchList() {
  loading.value = true
  try {
    const params: any = { ...queryParams }
    if (searchKey.value) params.keyword = searchKey.value
    const res: any = await getAttendanceConfigList(params)
    tableData.value = res.data?.list || res.data || []
    total.value = res.data?.total || tableData.value.length
  } catch {
    ElMessage.error('获取考勤配置列表失败')
  } finally {
    loading.value = false
  }
}

async function handleTest(row: AttendanceConfigItem) {
  try {
    await testAttendanceConnection(row.id)
    ElMessage.success('连接测试成功')
    fetchList()
  } catch {
    ElMessage.error('连接测试失败')
  }
}

async function handleTestCurrent() {
  if (!currentId.value) {
    ElMessage.warning('请先保存配置后再测试连接')
    return
  }
  handleTest({ id: currentId.value } as AttendanceConfigItem)
}

function openDialog(row?: AttendanceConfigItem) {
  isEdit.value = !!row
  if (row) {
    currentId.value = row.id
    form.config_name = row.config_name
    form.provider_type = row.provider_type
    form.api_url = row.api_url
    form.app_key = row.app_key || ''
    form.app_secret = row.app_secret || ''
    form.access_token = row.access_token || ''
    form.sync_interval = row.sync_interval || 30
    form.status = row.status
    form.remark = row.remark || ''
  } else {
    currentId.value = 0
  }
  dialogVisible.value = true
}

function resetForm() {
  form.config_name = ''
  form.provider_type = 'dingtalk'
  form.api_url = ''
  form.app_key = ''
  form.app_secret = ''
  form.access_token = ''
  form.sync_interval = 30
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
      await updateAttendanceConfig(currentId.value, { ...form })
      ElMessage.success('修改成功')
    } else {
      await createAttendanceConfig({ ...form })
      ElMessage.success('新增成功')
    }
    dialogVisible.value = false
    fetchList()
  } catch {
  } finally {
    submitLoading.value = false
  }
}

async function handleDelete(row: AttendanceConfigItem) {
  try {
    await ElMessageBox.confirm(`确认删除配置「${row.config_name}」？`, '提示', { type: 'warning' })
    await deleteAttendanceConfig(row.id)
    ElMessage.success('删除成功')
    fetchList()
  } catch {
  }
}

onMounted(() => {
  fetchList()
})
</script>

<style scoped>
.page-container {
  padding: 20px;
}

.filter-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}

.action-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
}

.pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}
</style>
