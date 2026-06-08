<template>
  <div class="page-container">
    <div class="filter-bar">
      <el-input
        v-model="searchKey"
        placeholder="搜索流程名称"
        clearable
        style="width: 240px"
        :prefix-icon="Search"
        @clear="fetchList"
        @keyup.enter="fetchList"
      />
      <el-select v-model="queryParams.status" placeholder="状态" clearable style="width: 120px">
        <el-option label="启用" :value="1" />
        <el-option label="禁用" :value="0" />
      </el-select>
      <el-button type="primary" :icon="Search" @click="fetchList">搜索</el-button>
    </div>

    <div class="action-bar">
      <el-button type="primary" :icon="Plus" @click="openDialog()">新增流程</el-button>
    </div>

    <el-table :data="tableData" border stripe row-key="id" v-loading="loading">
      <el-table-column prop="flow_code" label="流程编码" width="140" />
      <el-table-column prop="flow_name" label="流程名称" min-width="180" />
      <el-table-column prop="flow_type" label="流程类型" width="140" align="center">
        <template #default="{ row }">
          {{ getFlowTypeText(row.flow_type) }}
        </template>
      </el-table-column>
      <el-table-column label="节点数" width="100" align="center">
        <template #default="{ row }">
          {{ row.node_count || 0 }}
        </template>
      </el-table-column>
      <el-table-column label="状态" width="100" align="center">
        <template #default="{ row }">
          <el-tag :type="row.status === 1 ? 'success' : 'info'">
            {{ row.status === 1 ? '启用' : '禁用' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="description" label="流程描述" min-width="200" show-overflow-tooltip />
      <el-table-column label="操作" width="240" align="center" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" :icon="Setting" @click="openNodeConfig(row)">节点配置</el-button>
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
      :title="isEdit ? '编辑审批流程' : '新增审批流程'"
      width="560px"
      :close-on-click-modal="false"
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="流程编码" prop="flow_code">
          <el-input v-model="form.flow_code" placeholder="请输入流程编码" />
        </el-form-item>
        <el-form-item label="流程名称" prop="flow_name">
          <el-input v-model="form.flow_name" placeholder="请输入流程名称" />
        </el-form-item>
        <el-form-item label="流程类型" prop="flow_type">
          <el-select v-model="form.flow_type" placeholder="请选择流程类型" style="width: 100%">
            <el-option label="请假申请" value="leave" />
            <el-option label="报销申请" value="expense" />
            <el-option label="采购申请" value="purchase" />
            <el-option label="合同审批" value="contract" />
            <el-option label="入职审批" value="onboard" />
            <el-option label="离职审批" value="offboard" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio :value="1">启用</el-radio>
            <el-radio :value="0">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="流程描述" prop="description">
          <el-input v-model="form.description" type="textarea" :rows="3" placeholder="请输入流程描述" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmit">确认</el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="nodeDialogVisible"
      title="审批节点配置"
      width="720px"
      :close-on-click-modal="false"
    >
      <div class="node-toolbar">
        <el-button type="primary" :icon="Plus" size="small" @click="addNode">添加节点</el-button>
        <span class="tip-text">拖拽调整节点顺序</span>
      </div>

      <div class="node-list" v-loading="nodeLoading">
        <div v-if="nodeList.length === 0" class="empty-node">
          <el-empty description="暂无节点，请点击上方按钮添加" />
        </div>
        <div
          v-for="(node, index) in nodeList"
          :key="node.id || index"
          class="node-item"
        >
          <div class="node-header">
            <span class="node-order">节点 {{ index + 1 }}</span>
            <span class="node-actions">
              <el-button link type="danger" size="small" :icon="Delete" @click="removeNode(index)">删除</el-button>
            </span>
          </div>
          <el-form :model="node" label-width="80px" class="node-form">
            <el-row :gutter="12">
              <el-col :span="12">
                <el-form-item label="节点名称">
                  <el-input v-model="node.node_name" placeholder="请输入节点名称" size="small" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="节点类型">
                  <el-select v-model="node.node_type" placeholder="请选择" size="small" style="width: 100%">
                    <el-option label="审批" value="approve" />
                    <el-option label="会签" value="countersign" />
                    <el-option label="或签" value="or_sign" />
                    <el-option label="抄送" value="cc" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="审批人">
                  <el-select
                    v-model="node.approver_ids"
                    placeholder="请选择审批人"
                    multiple
                    filterable
                    size="small"
                    style="width: 100%"
                  >
                    <el-option
                      v-for="emp in employeeList"
                      :key="emp.id"
                      :label="emp.emp_name"
                      :value="emp.id"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="审批岗位">
                  <el-select
                    v-model="node.approver_position_ids"
                    placeholder="请选择审批岗位"
                    multiple
                    size="small"
                    style="width: 100%"
                  >
                    <el-option
                      v-for="pos in positionList"
                      :key="pos.id"
                      :label="pos.position_name"
                      :value="pos.id"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="备注">
                  <el-input v-model="node.remark" placeholder="节点备注" size="small" />
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>
        </div>
      </div>

      <template #footer>
        <el-button @click="nodeDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="nodeSubmitLoading" @click="handleSaveNodes">保存节点</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { Search, Plus, Edit, Delete, Setting } from '@element-plus/icons-vue'
import {
  getApprovalFlowList,
  createApprovalFlow,
  updateApprovalFlow,
  deleteApprovalFlow,
  getApprovalFlowNodes,
  createApprovalFlowNode,
  updateApprovalFlowNode,
  deleteApprovalFlowNode,
  getEmployeeProfileList,
  getPositionList
} from '@/api/hr'

interface ApprovalFlowItem {
  id: number
  flow_code: string
  flow_name: string
  flow_type: string
  status: number
  node_count: number
  description: string
}

interface ApprovalNodeItem {
  id?: number
  node_name: string
  node_type: string
  approver_ids: number[]
  approver_position_ids: number[]
  sort: number
  remark: string
}

const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const nodeDialogVisible = ref(false)
const nodeLoading = ref(false)
const nodeSubmitLoading = ref(false)
const isEdit = ref(false)
const searchKey = ref('')
const currentId = ref(0)
const total = ref(0)
const tableData = ref<ApprovalFlowItem[]>([])
const nodeList = ref<ApprovalNodeItem[]>([])
const employeeList = ref<any[]>([])
const positionList = ref<any[]>([])

const formRef = ref<FormInstance>()

const queryParams = reactive({
  status: undefined as number | undefined,
  page: 1,
  pageSize: 10
})

const form = reactive({
  flow_code: '',
  flow_name: '',
  flow_type: 'leave',
  status: 1,
  description: ''
})

const rules: FormRules = {
  flow_code: [{ required: true, message: '请输入流程编码', trigger: 'blur' }],
  flow_name: [{ required: true, message: '请输入流程名称', trigger: 'blur' }],
  flow_type: [{ required: true, message: '请选择流程类型', trigger: 'change' }]
}

function getFlowTypeText(type: string): string {
  const map: Record<string, string> = {
    leave: '请假申请',
    expense: '报销申请',
    purchase: '采购申请',
    contract: '合同审批',
    onboard: '入职审批',
    offboard: '离职审批',
    other: '其他'
  }
  return map[type] || type
}

async function fetchEmployeeList() {
  try {
    const res: any = await getEmployeeProfileList({ pageSize: 1000 })
    employeeList.value = res.data?.list || res.data || []
  } catch {
    employeeList.value = []
  }
}

async function fetchPositionList() {
  try {
    const res: any = await getPositionList({ pageSize: 1000 })
    positionList.value = res.data?.list || res.data || []
  } catch {
    positionList.value = []
  }
}

async function fetchList() {
  loading.value = true
  try {
    const params: any = { ...queryParams }
    if (searchKey.value) params.keyword = searchKey.value
    const res: any = await getApprovalFlowList(params)
    tableData.value = res.data?.list || res.data || []
    total.value = res.data?.total || tableData.value.length
  } catch {
    ElMessage.error('获取审批流程列表失败')
  } finally {
    loading.value = false
  }
}

function openDialog(row?: ApprovalFlowItem) {
  isEdit.value = !!row
  if (row) {
    currentId.value = row.id
    form.flow_code = row.flow_code
    form.flow_name = row.flow_name
    form.flow_type = row.flow_type
    form.status = row.status
    form.description = row.description || ''
  } else {
    currentId.value = 0
  }
  dialogVisible.value = true
}

function resetForm() {
  form.flow_code = ''
  form.flow_name = ''
  form.flow_type = 'leave'
  form.status = 1
  form.description = ''
  formRef.value?.resetFields()
}

async function handleSubmit() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  submitLoading.value = true
  try {
    if (isEdit.value) {
      await updateApprovalFlow(currentId.value, { ...form })
      ElMessage.success('修改成功')
    } else {
      await createApprovalFlow({ ...form })
      ElMessage.success('新增成功')
    }
    dialogVisible.value = false
    fetchList()
  } catch {
  } finally {
    submitLoading.value = false
  }
}

async function handleDelete(row: ApprovalFlowItem) {
  try {
    await ElMessageBox.confirm(`确认删除流程「${row.flow_name}」？`, '提示', { type: 'warning' })
    await deleteApprovalFlow(row.id)
    ElMessage.success('删除成功')
    fetchList()
  } catch {
  }
}

async function openNodeConfig(row: ApprovalFlowItem) {
  currentId.value = row.id
  nodeLoading.value = true
  try {
    const res: any = await getApprovalFlowNodes(row.id)
    nodeList.value = (res.data || []).map((item: any) => ({
      id: item.id,
      node_name: item.node_name || '',
      node_type: item.node_type || 'approve',
      approver_ids: item.approver_ids || [],
      approver_position_ids: item.approver_position_ids || [],
      sort: item.sort || 0,
      remark: item.remark || ''
    }))
    nodeDialogVisible.value = true
  } catch {
    ElMessage.error('获取节点列表失败')
  } finally {
    nodeLoading.value = false
  }
}

function addNode() {
  nodeList.value.push({
    node_name: `节点${nodeList.value.length + 1}`,
    node_type: 'approve',
    approver_ids: [],
    approver_position_ids: [],
    sort: nodeList.value.length + 1,
    remark: ''
  })
}

function removeNode(index: number) {
  nodeList.value.splice(index, 1)
  nodeList.value.forEach((node, i) => {
    node.sort = i + 1
  })
}

async function handleSaveNodes() {
  if (nodeList.value.length === 0) {
    ElMessage.warning('请至少添加一个节点')
    return
  }

  nodeSubmitLoading.value = true
  try {
    for (let i = 0; i < nodeList.value.length; i++) {
      const node = { ...nodeList.value[i], sort: i + 1 }
      if (node.id) {
        await updateApprovalFlowNode(currentId.value, node.id, node)
      } else {
        await createApprovalFlowNode(currentId.value, node)
      }
    }
    ElMessage.success('节点保存成功')
    nodeDialogVisible.value = false
    fetchList()
  } catch {
    ElMessage.error('节点保存失败')
  } finally {
    nodeSubmitLoading.value = false
  }
}

onMounted(() => {
  fetchEmployeeList()
  fetchPositionList()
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

.node-toolbar {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.tip-text {
  color: #909399;
  font-size: 12px;
}

.node-list {
  max-height: 500px;
  overflow-y: auto;
}

.empty-node {
  padding: 40px 0;
}

.node-item {
  border: 1px solid #e4e7ed;
  border-radius: 6px;
  margin-bottom: 12px;
  background: #fafafa;
}

.node-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 16px;
  background: #f0f2f5;
  border-radius: 6px 6px 0 0;
}

.node-order {
  font-weight: 600;
  color: #303133;
}

.node-form {
  padding: 12px 16px;
}
</style>
