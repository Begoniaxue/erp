<template>
  <div class="page-container">
    <div class="filter-bar">
      <el-input
        v-model="searchKey"
        placeholder="搜索请假事由"
        clearable
        style="width: 240px"
        :prefix-icon="Search"
        @clear="fetchList"
        @keyup.enter="fetchList"
      />
      <el-select v-model="queryParams.leave_type" placeholder="请假类型" clearable style="width: 140px">
        <el-option label="年假" value="annual" />
        <el-option label="事假" value="personal" />
        <el-option label="病假" value="sick" />
        <el-option label="婚假" value="marriage" />
        <el-option label="产假" value="maternity" />
        <el-option label="陪产假" value="paternity" />
        <el-option label="丧假" value="funeral" />
        <el-option label="调休" value="compensatory" />
      </el-select>
      <el-select v-model="queryParams.status" placeholder="审批状态" clearable style="width: 140px">
        <el-option label="草稿" :value="0" />
        <el-option label="审批中" :value="1" />
        <el-option label="已通过" :value="2" />
        <el-option label="已驳回" :value="3" />
        <el-option label="已撤销" :value="4" />
      </el-select>
      <el-date-picker
        v-model="queryParams.date_range"
        type="daterange"
        range-separator="至"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
        value-format="YYYY-MM-DD"
        style="width: 260px"
      />
      <el-button type="primary" :icon="Search" @click="handleSearch">搜索</el-button>
      <el-button @click="handleReset">重置</el-button>
    </div>

    <div class="action-bar">
      <el-button type="primary" :icon="Plus" @click="openDialog()">申请请假</el-button>
    </div>

    <el-table :data="tableData" border stripe row-key="id" v-loading="loading">
      <el-table-column prop="leave_no" label="申请单号" width="160" />
      <el-table-column prop="leave_type" label="请假类型" width="100" align="center">
        <template #default="{ row }">
          <el-tag :type="getLeaveTypeTagType(row.leave_type)">
            {{ getLeaveTypeText(row.leave_type) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="start_date" label="开始日期" width="120" :formatter="(row) => formatDate(row.start_date)" />
      <el-table-column prop="end_date" label="结束日期" width="120" :formatter="(row) => formatDate(row.end_date)" />
      <el-table-column prop="leave_days" label="请假天数" width="100" align="center">
        <template #default="{ row }">{{ row.leave_days }} 天</template>
      </el-table-column>
      <el-table-column prop="reason" label="请假事由" min-width="200" show-overflow-tooltip />
      <el-table-column label="审批状态" width="100" align="center">
        <template #default="{ row }">
          <el-tag :type="getStatusTagType(row.status)">
            {{ getStatusText(row.status) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="created_at" label="申请时间" width="160" :formatter="(row) => formatDateTime(row.created_at)" />
      <el-table-column label="操作" width="240" align="center" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" :icon="View" @click="handleView(row)">查看</el-button>
          <el-button
            v-if="row.status === 0 || row.status === 3"
            link type="primary"
            :icon="Edit"
            @click="openDialog(row)"
          >
            编辑
          </el-button>
          <el-button
            v-if="row.status === 1"
            link type="warning"
            :icon="Close"
            @click="handleCancel(row)"
          >
            撤销
          </el-button>
          <el-button
            v-if="row.status === 0 || row.status === 3"
            link type="danger"
            :icon="Delete"
            @click="handleDelete(row)"
          >
            删除
          </el-button>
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
      :title="dialogTitle"
      width="600px"
      :close-on-click-modal="false"
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px" :disabled="isView">
        <el-form-item label="请假类型" prop="leave_type">
          <el-select v-model="form.leave_type" placeholder="请选择请假类型" style="width: 100%">
            <el-option label="年假" value="annual" />
            <el-option label="事假" value="personal" />
            <el-option label="病假" value="sick" />
            <el-option label="婚假" value="marriage" />
            <el-option label="产假" value="maternity" />
            <el-option label="陪产假" value="paternity" />
            <el-option label="丧假" value="funeral" />
            <el-option label="调休" value="compensatory" />
          </el-select>
        </el-form-item>
        <el-form-item label="开始日期" prop="start_date">
          <el-date-picker
            v-model="form.start_date"
            type="date"
            value-format="YYYY-MM-DD"
            placeholder="请选择开始日期"
            style="width: 100%"
            @change="calcLeaveDays"
          />
        </el-form-item>
        <el-form-item label="开始时段" prop="start_period">
          <el-radio-group v-model="form.start_period">
            <el-radio value="am">上午</el-radio>
            <el-radio value="pm">下午</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="结束日期" prop="end_date">
          <el-date-picker
            v-model="form.end_date"
            type="date"
            value-format="YYYY-MM-DD"
            placeholder="请选择结束日期"
            style="width: 100%"
            @change="calcLeaveDays"
          />
        </el-form-item>
        <el-form-item label="结束时段" prop="end_period">
          <el-radio-group v-model="form.end_period">
            <el-radio value="am">上午</el-radio>
            <el-radio value="pm">下午</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="请假天数">
          <el-input-number v-model="form.leave_days" :min="0.5" :step="0.5" :precision="1" style="width: 100%" />
        </el-form-item>
        <el-form-item label="请假事由" prop="reason">
          <el-input v-model="form.reason" type="textarea" :rows="4" placeholder="请输入请假事由" />
        </el-form-item>
        <el-form-item label="附件">
          <el-upload
            :action="''"
            :auto-upload="false"
            multiple
            :limit="5"
            v-model:file-list="form.attachments"
          >
            <el-button size="small" type="primary">点击上传</el-button>
            <template #tip>
              <div class="el-upload__tip">最多上传5个文件，支持图片、PDF格式</div>
            </template>
          </el-upload>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" type="textarea" :rows="2" placeholder="请输入备注" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button v-if="isView" @click="dialogVisible = false">关闭</el-button>
        <template v-else>
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button :loading="submitLoading" @click="handleSaveDraft">保存草稿</el-button>
          <el-button type="primary" :loading="submitLoading" @click="handleSubmit(true)">提交审批</el-button>
        </template>
      </template>
    </el-dialog>

    <el-dialog v-model="approvalDialogVisible" title="审批记录" width="600px">
      <el-timeline>
        <el-timeline-item
          v-for="(record, index) in approvalRecords"
          :key="index"
          :timestamp="formatDateTime(record.created_at)"
          :type="getApprovalRecordType(record.action)"
          :icon="getApprovalRecordIcon(record.action)"
        >
          <div class="approval-record">
            <span class="record-title">{{ record.node_name }}</span>
            <span class="record-approver">{{ record.approver_name }}</span>
            <el-tag size="small" :type="getApprovalRecordTagType(record.action)">
              {{ getApprovalRecordActionText(record.action) }}
            </el-tag>
            <div v-if="record.comment" class="record-comment">意见：{{ record.comment }}</div>
          </div>
        </el-timeline-item>
      </el-timeline>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { Search, Plus, Edit, Delete, View, Close, Check } from '@element-plus/icons-vue'
import { formatDate, formatDateTime, extractDate } from '@/utils/date'
import {
  getLeaveRequestList,
  getLeaveRequestById,
  createLeaveRequest,
  updateLeaveRequest,
  deleteLeaveRequest,
  cancelLeaveRequest,
  getApprovalRecordList
} from '@/api/hr'

interface LeaveRequestItem {
  id: number
  leave_no: string
  leave_type: string
  start_date: string
  end_date: string
  leave_days: number
  reason: string
  status: number
  created_at: string
}

const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const approvalDialogVisible = ref(false)
const isEdit = ref(false)
const isView = ref(false)
const searchKey = ref('')
const currentId = ref(0)
const total = ref(0)
const tableData = ref<LeaveRequestItem[]>([])
const approvalRecords = ref<any[]>([])

const formRef = ref<FormInstance>()

const queryParams = reactive({
  leave_type: undefined as string | undefined,
  status: undefined as number | undefined,
  date_range: [] as string[],
  page: 1,
  pageSize: 10
})

const form = reactive({
  leave_type: 'annual',
  start_date: '',
  start_period: 'am',
  end_date: '',
  end_period: 'pm',
  leave_days: 1,
  reason: '',
  attachments: [] as any[],
  remark: ''
})

const rules: FormRules = {
  leave_type: [{ required: true, message: '请选择请假类型', trigger: 'change' }],
  start_date: [{ required: true, message: '请选择开始日期', trigger: 'change' }],
  end_date: [{ required: true, message: '请选择结束日期', trigger: 'change' }],
  reason: [{ required: true, message: '请输入请假事由', trigger: 'blur' }]
}

const dialogTitle = computed(() => {
  if (isView.value) return '请假详情'
  return isEdit.value ? '编辑请假申请' : '申请请假'
})

type TagType = 'primary' | 'success' | 'warning' | 'info' | 'danger'
type TimelineType = 'primary' | 'success' | 'warning' | 'info' | 'danger'

function getLeaveTypeText(type: string): string {
  const map: Record<string, string> = {
    annual: '年假',
    personal: '事假',
    sick: '病假',
    marriage: '婚假',
    maternity: '产假',
    paternity: '陪产假',
    funeral: '丧假',
    compensatory: '调休'
  }
  return map[type] || type
}

function getLeaveTypeTagType(type: string): TagType {
  const map: Record<string, TagType> = {
    annual: 'success',
    personal: 'warning',
    sick: 'danger',
    marriage: 'primary',
    maternity: 'primary',
    paternity: 'primary',
    funeral: 'info',
    compensatory: 'success'
  }
  return map[type] || 'info'
}

function getStatusTagType(status: number): TagType {
  const map: Record<number, TagType> = {
    0: 'info',
    1: 'warning',
    2: 'success',
    3: 'danger',
    4: 'info'
  }
  return map[status] || 'info'
}

function getStatusText(status: number): string {
  const map: Record<number, string> = {
    0: '草稿',
    1: '审批中',
    2: '已通过',
    3: '已驳回',
    4: '已撤销'
  }
  return map[status] || '未知'
}

function getApprovalRecordType(action: string): TimelineType {
  const map: Record<string, TimelineType> = {
    approve: 'success',
    reject: 'danger',
    submit: 'primary',
    cancel: 'info'
  }
  return map[action] || 'primary'
}

function getApprovalRecordIcon(action: string) {
  const map: Record<string, any> = {
    approve: Check,
    reject: Close
  }
  return map[action] || undefined
}

function getApprovalRecordTagType(action: string): TagType {
  const map: Record<string, TagType> = {
    approve: 'success',
    reject: 'danger',
    submit: 'primary',
    cancel: 'info'
  }
  return map[action] || 'info'
}

function getApprovalRecordActionText(action: string): string {
  const map: Record<string, string> = {
    approve: '通过',
    reject: '驳回',
    submit: '提交',
    cancel: '撤销'
  }
  return map[action] || action
}

function calcLeaveDays() {
  if (form.start_date && form.end_date) {
    const start = new Date(form.start_date)
    const end = new Date(form.end_date)
    if (end >= start) {
      let days = Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1
      if (form.start_period === 'pm') days -= 0.5
      if (form.end_period === 'am') days -= 0.5
      form.leave_days = Math.max(0.5, days)
    }
  }
}

async function fetchList() {
  loading.value = true
  try {
    const params: any = { ...queryParams }
    if (searchKey.value) params.keyword = searchKey.value
    if (queryParams.date_range?.length === 2) {
      params.start_date = queryParams.date_range[0]
      params.end_date = queryParams.date_range[1]
    }
    const res: any = await getLeaveRequestList(params)
    tableData.value = res.data?.list || res.data || []
    total.value = res.data?.total || tableData.value.length
  } catch {
    ElMessage.error('获取请假申请列表失败')
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  queryParams.page = 1
  fetchList()
}

function handleReset() {
  searchKey.value = ''
  queryParams.leave_type = undefined
  queryParams.status = undefined
  queryParams.date_range = []
  queryParams.page = 1
  fetchList()
}

async function handleView(row: LeaveRequestItem) {
  isView.value = true
  isEdit.value = false
  currentId.value = row.id
  try {
    const res: any = await getLeaveRequestById(row.id)
    const data = res.data || {}
    Object.assign(form, data)
    form.attachments = data.attachments || []
    const recordRes: any = await getApprovalRecordList(data.approval_instance_id || row.id)
    approvalRecords.value = recordRes.data || []
    dialogVisible.value = true
  } catch {
    ElMessage.error('获取请假详情失败')
  }
}

function openDialog(row?: LeaveRequestItem) {
  isView.value = false
  isEdit.value = !!row
  if (row) {
    currentId.value = row.id
    Object.assign(form, row)
    form.start_date = extractDate(row.start_date)
    form.end_date = extractDate(row.end_date)
  } else {
    currentId.value = 0
  }
  dialogVisible.value = true
}

function resetForm() {
  form.leave_type = 'annual'
  form.start_date = ''
  form.start_period = 'am'
  form.end_date = ''
  form.end_period = 'pm'
  form.leave_days = 1
  form.reason = ''
  form.attachments = []
  form.remark = ''
  formRef.value?.resetFields()
}

async function handleSaveDraft() {
  await handleSubmit(false)
}

async function handleSubmit(submitApproval: boolean) {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  submitLoading.value = true
  try {
    const data = { ...form, status: submitApproval ? 1 : 0 }
    if (isEdit.value) {
      await updateLeaveRequest(currentId.value, data)
      ElMessage.success(submitApproval ? '提交成功' : '保存成功')
    } else {
      await createLeaveRequest(data)
      ElMessage.success(submitApproval ? '提交成功' : '保存成功')
    }
    dialogVisible.value = false
    fetchList()
  } catch {
  } finally {
    submitLoading.value = false
  }
}

async function handleCancel(row: LeaveRequestItem) {
  try {
    await ElMessageBox.confirm('确认撤销该请假申请？', '提示', { type: 'warning' })
    await cancelLeaveRequest(row.id)
    ElMessage.success('撤销成功')
    fetchList()
  } catch {
  }
}

async function handleDelete(row: LeaveRequestItem) {
  try {
    await ElMessageBox.confirm(`确认删除请假申请「${row.leave_no}」？`, '提示', { type: 'warning' })
    await deleteLeaveRequest(row.id)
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

.approval-record {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.record-title {
  font-weight: 600;
  color: #303133;
}

.record-approver {
  color: #606266;
}

.record-comment {
  width: 100%;
  color: #909399;
  font-size: 13px;
  margin-top: 4px;
}
</style>
