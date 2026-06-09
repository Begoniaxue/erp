<template>
  <div class="page-container">
    <el-tabs v-model="activeTab" class="approval-tabs" @tab-change="handleTabChange">
      <el-tab-pane label="待办审批" name="todo">
        <div class="filter-bar">
          <el-input
            v-model="searchKey"
            placeholder="搜索申请单号/申请人"
            clearable
            style="width: 240px"
            :prefix-icon="Search"
            @clear="fetchList"
            @keyup.enter="fetchList"
          />
          <el-select v-model="queryParams.instance_type" placeholder="审批类型" clearable style="width: 160px">
            <el-option label="请假申请" value="leave" />
            <el-option label="报销申请" value="expense" />
            <el-option label="采购申请" value="purchase" />
            <el-option label="合同审批" value="contract" />
          </el-select>
          <el-button type="primary" :icon="Search" @click="fetchList">搜索</el-button>
        </div>

        <el-table :data="todoList" border stripe row-key="id" v-loading="todoLoading">
          <el-table-column prop="instance_no" label="申请单号" width="180" />
          <el-table-column prop="instance_type" label="审批类型" width="120" align="center">
            <template #default="{ row }">
              <el-tag :type="getInstanceTypeTagType(row.instance_type)">
                {{ getInstanceTypeText(row.instance_type) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="title" label="审批标题" min-width="200" show-overflow-tooltip />
          <el-table-column prop="applicant_name" label="申请人" width="100" />
          <el-table-column prop="current_node" label="当前节点" width="140" />
          <el-table-column label="紧急程度" width="100" align="center">
            <template #default="{ row }">
              <el-tag :type="getUrgencyTagType(row.urgency)">
                {{ getUrgencyText(row.urgency) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="created_at" label="申请时间" width="160" :formatter="(row) => formatDateTime(row.created_at)" />
          <el-table-column label="操作" width="220" align="center" fixed="right">
            <template #default="{ row }">
              <el-button link type="primary" :icon="View" @click="handleView(row)">查看详情</el-button>
              <el-button link type="success" :icon="Check" @click="openApproveDialog(row)">通过</el-button>
              <el-button link type="danger" :icon="Close" @click="openRejectDialog(row)">驳回</el-button>
            </template>
          </el-table-column>
        </el-table>

        <el-pagination
          v-model:current-page="todoQueryParams.page"
          v-model:page-size="todoQueryParams.pageSize"
          :total="todoTotal"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          class="pagination"
          @size-change="fetchTodoList"
          @current-change="fetchTodoList"
        />
      </el-tab-pane>

      <el-tab-pane label="已办审批" name="done">
        <div class="filter-bar">
          <el-input
            v-model="doneSearchKey"
            placeholder="搜索申请单号/申请人"
            clearable
            style="width: 240px"
            :prefix-icon="Search"
            @clear="fetchDoneList"
            @keyup.enter="fetchDoneList"
          />
          <el-select v-model="doneQueryParams.instance_type" placeholder="审批类型" clearable style="width: 160px">
            <el-option label="请假申请" value="leave" />
            <el-option label="报销申请" value="expense" />
            <el-option label="采购申请" value="purchase" />
            <el-option label="合同审批" value="contract" />
          </el-select>
          <el-select v-model="doneQueryParams.action" placeholder="处理结果" clearable style="width: 140px">
            <el-option label="已通过" value="approve" />
            <el-option label="已驳回" value="reject" />
          </el-select>
          <el-button type="primary" :icon="Search" @click="fetchDoneList">搜索</el-button>
        </div>

        <el-table :data="doneList" border stripe row-key="id" v-loading="doneLoading">
          <el-table-column prop="instance_no" label="申请单号" width="180" />
          <el-table-column prop="instance_type" label="审批类型" width="120" align="center">
            <template #default="{ row }">
              <el-tag :type="getInstanceTypeTagType(row.instance_type)">
                {{ getInstanceTypeText(row.instance_type) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="title" label="审批标题" min-width="200" show-overflow-tooltip />
          <el-table-column prop="applicant_name" label="申请人" width="100" />
          <el-table-column label="处理结果" width="100" align="center">
            <template #default="{ row }">
              <el-tag :type="row.action === 'approve' ? 'success' : 'danger'">
                {{ row.action === 'approve' ? '已通过' : '已驳回' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="processed_at" label="处理时间" width="160" :formatter="(row) => formatDateTime(row.processed_at)" />
          <el-table-column label="操作" width="120" align="center" fixed="right">
            <template #default="{ row }">
              <el-button link type="primary" :icon="View" @click="handleView(row)">查看</el-button>
            </template>
          </el-table-column>
        </el-table>

        <el-pagination
          v-model:current-page="doneQueryParams.page"
          v-model:page-size="doneQueryParams.pageSize"
          :total="doneTotal"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          class="pagination"
          @size-change="fetchDoneList"
          @current-change="fetchDoneList"
        />
      </el-tab-pane>

      <el-tab-pane label="我发起的" name="initiated">
        <div class="filter-bar">
          <el-input
            v-model="initiatedSearchKey"
            placeholder="搜索申请单号/标题"
            clearable
            style="width: 240px"
            :prefix-icon="Search"
            @clear="fetchInitiatedList"
            @keyup.enter="fetchInitiatedList"
          />
          <el-select v-model="initiatedQueryParams.instance_type" placeholder="审批类型" clearable style="width: 160px">
            <el-option label="请假申请" value="leave" />
            <el-option label="报销申请" value="expense" />
            <el-option label="采购申请" value="purchase" />
            <el-option label="合同审批" value="contract" />
          </el-select>
          <el-select v-model="initiatedQueryParams.status" placeholder="审批状态" clearable style="width: 140px">
            <el-option label="审批中" :value="1" />
            <el-option label="已通过" :value="2" />
            <el-option label="已驳回" :value="3" />
            <el-option label="已撤销" :value="4" />
          </el-select>
          <el-button type="primary" :icon="Search" @click="fetchInitiatedList">搜索</el-button>
        </div>

        <el-table :data="initiatedList" border stripe row-key="id" v-loading="initiatedLoading">
          <el-table-column prop="instance_no" label="申请单号" width="180" />
          <el-table-column prop="instance_type" label="审批类型" width="120" align="center">
            <template #default="{ row }">
              <el-tag :type="getInstanceTypeTagType(row.instance_type)">
                {{ getInstanceTypeText(row.instance_type) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="title" label="审批标题" min-width="200" show-overflow-tooltip />
          <el-table-column label="审批状态" width="100" align="center">
            <template #default="{ row }">
              <el-tag :type="getInstanceStatusTagType(row.status)">
                {{ getInstanceStatusText(row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="current_node" label="当前节点" width="140" />
          <el-table-column prop="created_at" label="发起时间" width="160" :formatter="(row) => formatDateTime(row.created_at)" />
          <el-table-column label="操作" width="120" align="center" fixed="right">
            <template #default="{ row }">
              <el-button link type="primary" :icon="View" @click="handleView(row)">查看</el-button>
            </template>
          </el-table-column>
        </el-table>

        <el-pagination
          v-model:current-page="initiatedQueryParams.page"
          v-model:page-size="initiatedQueryParams.pageSize"
          :total="initiatedTotal"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          class="pagination"
          @size-change="fetchInitiatedList"
          @current-change="fetchInitiatedList"
        />
      </el-tab-pane>
    </el-tabs>

    <el-dialog
      v-model="approveDialogVisible"
      title="审批通过"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form ref="approveFormRef" :model="approveForm" :rules="approveRules" label-width="80px">
        <el-form-item label="审批意见" prop="comment">
          <el-input v-model="approveForm.comment" type="textarea" :rows="4" placeholder="请输入审批意见（可选）" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="approveDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="approveLoading" @click="handleApprove">确认通过</el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="rejectDialogVisible"
      title="审批驳回"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form ref="rejectFormRef" :model="rejectForm" :rules="rejectRules" label-width="80px">
        <el-form-item label="驳回原因" prop="comment">
          <el-input v-model="rejectForm.comment" type="textarea" :rows="4" placeholder="请输入驳回原因" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="rejectDialogVisible = false">取消</el-button>
        <el-button type="danger" :loading="rejectLoading" @click="handleReject">确认驳回</el-button>
      </template>
    </el-dialog>

    <el-drawer v-model="detailDrawerVisible" title="审批详情" size="640px">
      <div class="detail-section" v-if="currentInstance">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="申请单号">{{ currentInstance.instance_no }}</el-descriptions-item>
          <el-descriptions-item label="审批类型">
            {{ getInstanceTypeText(currentInstance.instance_type) }}
          </el-descriptions-item>
          <el-descriptions-item label="审批标题" :span="2">{{ currentInstance.title }}</el-descriptions-item>
          <el-descriptions-item label="申请人">{{ currentInstance.applicant_name }}</el-descriptions-item>
          <el-descriptions-item label="申请时间">{{ formatDateTime(currentInstance.created_at) }}</el-descriptions-item>
          <el-descriptions-item label="审批状态">
            <el-tag :type="getInstanceStatusTagType(currentInstance.status)">
              {{ getInstanceStatusText(currentInstance.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="紧急程度">
            <el-tag :type="getUrgencyTagType(currentInstance.urgency)">
              {{ getUrgencyText(currentInstance.urgency) }}
            </el-tag>
          </el-descriptions-item>
        </el-descriptions>

        <el-divider content-position="left">申请详情</el-divider>
        <div class="detail-content" v-if="currentInstance.detail">
          <pre>{{ JSON.stringify(currentInstance.detail, null, 2) }}</pre>
        </div>
        <el-empty v-else description="暂无详情数据" :image-size="60" />

        <el-divider content-position="left">审批流程</el-divider>
        <el-steps :active="activeStepIndex" finish-status="success" align-center>
          <el-step
            v-for="(step, index) in approvalSteps"
            :key="index"
            :title="step.node_name"
            :description="step.status_text"
          />
        </el-steps>

        <el-divider content-position="left">审批记录</el-divider>
        <el-timeline>
          <el-timeline-item
            v-for="(record, index) in approvalRecords"
            :key="index"
            :timestamp="formatDateTime(record.created_at)"
            :type="getRecordType(record.action)"
          >
            <div class="approval-record">
              <span class="record-node">{{ record.node_name }}</span>
              <span class="record-approver">{{ record.approver_name }}</span>
              <el-tag size="small" :type="getRecordTagType(record.action)">
                {{ getRecordActionText(record.action) }}
              </el-tag>
              <div v-if="record.comment" class="record-comment">意见：{{ record.comment }}</div>
            </div>
          </el-timeline-item>
        </el-timeline>
      </div>
    </el-drawer>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { Search, View, Check, Close } from '@element-plus/icons-vue'
import { formatDateTime } from '@/utils/date'
import {
  getMyApprovalTodoList,
  getMyApprovalDoneList,
  getMyApprovalInitiatedList,
  getApprovalInstanceById,
  getApprovalRecordList,
  approveInstance,
  rejectInstance
} from '@/api/hr'

interface ApprovalInstanceItem {
  id: number
  instance_no: string
  instance_type: string
  title: string
  applicant_name: string
  current_node: string
  urgency: number
  status: number
  action?: string
  created_at: string
  processed_at?: string
}

const activeTab = ref('todo')
const searchKey = ref('')
const doneSearchKey = ref('')
const initiatedSearchKey = ref('')

const todoLoading = ref(false)
const doneLoading = ref(false)
const initiatedLoading = ref(false)
const approveLoading = ref(false)
const rejectLoading = ref(false)

const todoTotal = ref(0)
const doneTotal = ref(0)
const initiatedTotal = ref(0)

const todoList = ref<ApprovalInstanceItem[]>([])
const doneList = ref<ApprovalInstanceItem[]>([])
const initiatedList = ref<ApprovalInstanceItem[]>([])

const approveDialogVisible = ref(false)
const rejectDialogVisible = ref(false)
const detailDrawerVisible = ref(false)

const currentId = ref(0)
const currentInstance = ref<any>(null)
const approvalRecords = ref<any[]>([])
const approvalSteps = ref<any[]>([])

const approveFormRef = ref<FormInstance>()
const rejectFormRef = ref<FormInstance>()

const queryParams = reactive({
  instance_type: undefined as string | undefined
})

const todoQueryParams = reactive({
  instance_type: undefined as string | undefined,
  page: 1,
  pageSize: 10
})

const doneQueryParams = reactive({
  instance_type: undefined as string | undefined,
  action: undefined as string | undefined,
  page: 1,
  pageSize: 10
})

const initiatedQueryParams = reactive({
  instance_type: undefined as string | undefined,
  status: undefined as number | undefined,
  page: 1,
  pageSize: 10
})

const approveForm = reactive({
  comment: ''
})

const rejectForm = reactive({
  comment: ''
})

const approveRules: FormRules = {}

const rejectRules: FormRules = {
  comment: [{ required: true, message: '请输入驳回原因', trigger: 'blur' }]
}

const activeStepIndex = computed(() => {
  if (!approvalSteps.value.length) return 0
  const index = approvalSteps.value.findIndex((s) => s.status === 'pending' || s.status === 'processing')
  return index === -1 ? approvalSteps.value.length : index
})

type TagType = 'primary' | 'success' | 'warning' | 'info' | 'danger'
type TimelineType = 'primary' | 'success' | 'warning' | 'info' | 'danger'

function getInstanceTypeText(type: string): string {
  const map: Record<string, string> = {
    leave: '请假申请',
    expense: '报销申请',
    purchase: '采购申请',
    contract: '合同审批'
  }
  return map[type] || type
}

function getInstanceTypeTagType(type: string): TagType {
  const map: Record<string, TagType> = {
    leave: 'primary',
    expense: 'warning',
    purchase: 'success',
    contract: 'danger'
  }
  return map[type] || 'info'
}

function getInstanceStatusText(status: number): string {
  const map: Record<number, string> = {
    0: '草稿',
    1: '审批中',
    2: '已通过',
    3: '已驳回',
    4: '已撤销'
  }
  return map[status] || '未知'
}

function getInstanceStatusTagType(status: number): TagType {
  const map: Record<number, TagType> = {
    0: 'info',
    1: 'warning',
    2: 'success',
    3: 'danger',
    4: 'info'
  }
  return map[status] || 'info'
}

function getUrgencyText(urgency: number): string {
  const map: Record<number, string> = {
    1: '普通',
    2: '紧急',
    3: '特急'
  }
  return map[urgency] || '普通'
}

function getUrgencyTagType(urgency: number): TagType {
  const map: Record<number, TagType> = {
    1: 'info',
    2: 'warning',
    3: 'danger'
  }
  return map[urgency] || 'info'
}

function getRecordType(action: string): TimelineType {
  const map: Record<string, TimelineType> = {
    approve: 'success',
    reject: 'danger',
    submit: 'primary',
    cancel: 'info'
  }
  return map[action] || 'primary'
}

function getRecordTagType(action: string): TagType {
  const map: Record<string, TagType> = {
    approve: 'success',
    reject: 'danger',
    submit: 'primary',
    cancel: 'info'
  }
  return map[action] || 'info'
}

function getRecordActionText(action: string): string {
  const map: Record<string, string> = {
    approve: '通过',
    reject: '驳回',
    submit: '提交',
    cancel: '撤销'
  }
  return map[action] || action
}

function handleTabChange(tab: string) {
  activeTab.value = tab
}

async function fetchTodoList() {
  todoLoading.value = true
  try {
    const params: any = { ...todoQueryParams }
    if (searchKey.value) params.keyword = searchKey.value
    const res: any = await getMyApprovalTodoList(params)
    todoList.value = res.data?.list || res.data || []
    todoTotal.value = res.data?.total || todoList.value.length
  } catch {
    ElMessage.error('获取待办审批列表失败')
  } finally {
    todoLoading.value = false
  }
}

async function fetchDoneList() {
  doneLoading.value = true
  try {
    const params: any = { ...doneQueryParams }
    if (doneSearchKey.value) params.keyword = doneSearchKey.value
    const res: any = await getMyApprovalDoneList(params)
    doneList.value = res.data?.list || res.data || []
    doneTotal.value = res.data?.total || doneList.value.length
  } catch {
    ElMessage.error('获取已办审批列表失败')
  } finally {
    doneLoading.value = false
  }
}

async function fetchInitiatedList() {
  initiatedLoading.value = true
  try {
    const params: any = { ...initiatedQueryParams }
    if (initiatedSearchKey.value) params.keyword = initiatedSearchKey.value
    const res: any = await getMyApprovalInitiatedList(params)
    initiatedList.value = res.data?.list || res.data || []
    initiatedTotal.value = res.data?.total || initiatedList.value.length
  } catch {
    ElMessage.error('获取我发起的审批列表失败')
  } finally {
    initiatedLoading.value = false
  }
}

function fetchList() {
  if (activeTab.value === 'todo') fetchTodoList()
  else if (activeTab.value === 'done') fetchDoneList()
  else fetchInitiatedList()
}

async function handleView(row: ApprovalInstanceItem) {
  currentId.value = row.id
  try {
    const res: any = await getApprovalInstanceById(row.id)
    currentInstance.value = res.data || {}

    const recordRes: any = await getApprovalRecordList(row.id)
    approvalRecords.value = recordRes.data || []

    approvalSteps.value = (currentInstance.value.nodes || []).map((node: any) => ({
      node_name: node.node_name,
      status: node.status,
      status_text: node.status === 'done'
        ? `${node.approver_name || ''} 已处理`
        : node.status === 'processing'
          ? '处理中'
          : '待处理'
    }))

    detailDrawerVisible.value = true
  } catch {
    ElMessage.error('获取审批详情失败')
  }
}

function openApproveDialog(row: ApprovalInstanceItem) {
  currentId.value = row.id
  approveForm.comment = ''
  approveDialogVisible.value = true
}

function openRejectDialog(row: ApprovalInstanceItem) {
  currentId.value = row.id
  rejectForm.comment = ''
  rejectDialogVisible.value = true
}

async function handleApprove() {
  approveLoading.value = true
  try {
    await approveInstance(currentId.value, { comment: approveForm.comment })
    ElMessage.success('审批通过成功')
    approveDialogVisible.value = false
    fetchList()
  } catch {
  } finally {
    approveLoading.value = false
  }
}

async function handleReject() {
  const valid = await rejectFormRef.value?.validate().catch(() => false)
  if (!valid) return

  rejectLoading.value = true
  try {
    await rejectInstance(currentId.value, { comment: rejectForm.comment })
    ElMessage.success('审批驳回成功')
    rejectDialogVisible.value = false
    fetchList()
  } catch {
  } finally {
    rejectLoading.value = false
  }
}

onMounted(() => {
  fetchTodoList()
})
</script>

<style scoped>
.page-container {
  padding: 20px;
}

.approval-tabs {
  background: #fff;
  padding: 0 16px;
  border-radius: 4px;
}

.filter-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}

.pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.detail-section {
  padding: 8px;
}

.detail-content {
  background: #f5f7fa;
  padding: 12px;
  border-radius: 4px;
  max-height: 300px;
  overflow: auto;
}

.detail-content pre {
  margin: 0;
  font-size: 13px;
  white-space: pre-wrap;
  word-break: break-all;
}

.approval-record {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.record-node {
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
