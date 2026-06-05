<template>
  <div class="work-order-container">
    <div class="toolbar">
      <el-input
        v-model="searchKey"
        placeholder="搜索工单编号/产品名称"
        clearable
        style="width: 240px"
        :prefix-icon="Search"
        @clear="loadWorkOrders"
        @keyup.enter="loadWorkOrders"
      />
      <el-button type="primary" :icon="Plus" @click="openDialog()">新增工单</el-button>
    </div>

    <el-table :data="filteredWorkOrders" border stripe row-key="id" v-loading="loading">
      <el-table-column prop="work_order_no" label="工单编号" width="160" />
      <el-table-column prop="plan_no" label="计划编号" width="140" />
      <el-table-column prop="product_name" label="产品名称" min-width="160" />
      <el-table-column prop="specification" label="规格" width="100" />
      <el-table-column prop="unit" label="单位" width="70" align="center" />
      <el-table-column prop="plan_quantity" label="计划数量" width="100" align="right" />
      <el-table-column prop="actual_quantity" label="实际数量" width="100" align="right" />
      <el-table-column label="优先级" width="80" align="center">
        <template #default="{ row }">{{ getPriorityText(row.priority) }}</template>
      </el-table-column>
      <el-table-column prop="status" label="状态" width="120" align="center">
        <template #default="{ row }">
          <el-tag :type="getStatusTagType(row.status)">{{ getStatusText(row.status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="420" align="center" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" :icon="View" @click="viewDetail(row)">详情</el-button>
          <el-button link type="primary" v-if="row.status === 1" @click="openDialog(row)">编辑</el-button>
          <el-button link type="warning" v-if="row.status === 1" @click="handleStart(row)">开工</el-button>
          <el-button link type="success" v-if="row.status === 2" @click="openProcessDialog(row)">工序更新</el-button>
          <el-button link type="success" v-if="row.status === 2" @click="openPickDialog(row)">领料</el-button>
          <el-button link type="info" v-if="row.status === 2" @click="openReturnDialog(row)">退料</el-button>
          <el-button link type="primary" v-if="row.status === 2" @click="openStockInDialog(row)">完工入库</el-button>
          <el-button link type="success" v-if="row.status === 2" @click="handleComplete(row)">完工</el-button>
          <el-button link type="danger" v-if="row.status === 1" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑生产工单' : '新增生产工单'"
      width="1000px"
      :close-on-click-modal="false"
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="110px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="工单编号" prop="work_order_no">
              <el-input v-model="form.work_order_no" placeholder="请输入工单编号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="计划编号" prop="plan_no">
              <el-select v-model="form.plan_no" placeholder="请选择生产计划" style="width: 100%" @change="onPlanChange">
                <el-option
                  v-for="plan in plans"
                  :key="plan.id"
                  :label="plan.plan_no"
                  :value="plan.plan_no"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="产品名称" prop="product_name">
              <el-select v-model="form.product_id" placeholder="请选择产品" style="width: 100%" @change="onProductChange">
                <el-option
                  v-for="product in products"
                  :key="product.id"
                  :label="product.product_name"
                  :value="product.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="规格" prop="specification">
              <el-input v-model="form.specification" placeholder="规格" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="单位" prop="unit">
              <el-input v-model="form.unit" placeholder="单位" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="计划数量" prop="plan_quantity">
              <el-input-number v-model="form.plan_quantity" :min="1" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="优先级" prop="priority">
              <el-select v-model="form.priority" placeholder="优先级" style="width: 100%">
                <el-option label="高" :value="1" />
                <el-option label="中" :value="2" />
                <el-option label="低" :value="3" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="计划开始" prop="start_date">
              <el-date-picker v-model="form.start_date" type="date" style="width: 100%" value-format="YYYY-MM-DD" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="计划结束" prop="end_date">
              <el-date-picker v-model="form.end_date" type="date" style="width: 100%" value-format="YYYY-MM-DD" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="操作员" prop="operator_name">
          <el-input v-model="form.operator_name" placeholder="操作员" />
        </el-form-item>
        <el-form-item label="物料明细">
          <el-table :data="form.items" border size="small">
            <el-table-column label="物料名称" min-width="140">
              <template #default="{ row }">
                <el-select v-model="row.material_id" placeholder="请选择物料" style="width: 100%" @change="onMaterialChange(row)">
                  <el-option
                    v-for="material in materials"
                    :key="material.id"
                    :label="material.material_name"
                    :value="material.id"
                  />
                </el-select>
              </template>
            </el-table-column>
            <el-table-column label="规格" width="100">
              <template #default="{ row }">
                <el-input v-model="row.specification" placeholder="规格" />
              </template>
            </el-table-column>
            <el-table-column label="单位" width="70" align="center">
              <template #default="{ row }">
                <el-input v-model="row.unit" placeholder="单位" />
              </template>
            </el-table-column>
            <el-table-column label="需求数量" width="100" align="right">
              <template #default="{ row }">
                <el-input-number v-model="row.required_quantity" :min="0" style="width: 100%" />
              </template>
            </el-table-column>
            <el-table-column label="实际数量" width="100" align="right">
              <template #default="{ row }">
                <el-input-number v-model="row.actual_quantity" :min="0" style="width: 100%" />
              </template>
            </el-table-column>
            <el-table-column label="单价" width="100" align="right">
              <template #default="{ row }">
                <el-input-number v-model="row.unit_price" :min="0" :precision="2" style="width: 100%" @change="calculateAmount(row)" />
              </template>
            </el-table-column>
            <el-table-column label="金额" width="100" align="right">
              <template #default="{ row }">{{ row.amount }}</template>
            </el-table-column>
            <el-table-column label="操作" width="80" align="center">
              <template #default="{ $index }">
                <el-button link type="danger" @click="removeItem($index)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
          <el-button type="primary" size="small" style="margin-top: 10px" @click="addItem">
            <el-icon><Plus /></el-icon> 添加物料
          </el-button>
        </el-form-item>
        <el-form-item label="工序明细">
          <el-table :data="form.processes" border size="small">
            <el-table-column label="工序名称" min-width="140">
              <template #default="{ row }">
                <el-select v-model="row.process_id" placeholder="请选择工序" style="width: 100%" @change="onProcessChange(row)">
                  <el-option
                    v-for="process in processes"
                    :key="process.id"
                    :label="process.process_name"
                    :value="process.id"
                  />
                </el-select>
              </template>
            </el-table-column>
            <el-table-column label="工作中心" width="120">
              <template #default="{ row }">
                <el-input v-model="row.workcenter_name" placeholder="工作中心" />
              </template>
            </el-table-column>
            <el-table-column label="标准工时" width="100" align="right">
              <template #default="{ row }">
                <el-input-number v-model="row.standard_hour" :min="0" :precision="2" style="width: 100%" />
              </template>
            </el-table-column>
            <el-table-column label="计划数量" width="100" align="right">
              <template #default="{ row }">
                <el-input-number v-model="row.plan_quantity" :min="0" style="width: 100%" />
              </template>
            </el-table-column>
            <el-table-column label="排序" width="80" align="center">
              <template #default="{ row }">
                <el-input-number v-model="row.sort" :min="1" style="width: 100%" />
              </template>
            </el-table-column>
            <el-table-column label="操作" width="80" align="center">
              <template #default="{ $index }">
                <el-button link type="danger" @click="removeProcess($index)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
          <el-button type="primary" size="small" style="margin-top: 10px" @click="addProcess">
            <el-icon><Plus /></el-icon> 添加工序
          </el-button>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" type="textarea" :rows="2" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmit">确认</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="detailVisible" title="工单详情" width="1000px">
      <el-descriptions :column="2" border v-if="currentWorkOrder">
        <el-descriptions-item label="工单编号">{{ currentWorkOrder.work_order_no }}</el-descriptions-item>
        <el-descriptions-item label="计划编号">{{ currentWorkOrder.plan_no }}</el-descriptions-item>
        <el-descriptions-item label="产品名称">{{ currentWorkOrder.product_name }}</el-descriptions-item>
        <el-descriptions-item label="规格">{{ currentWorkOrder.specification }}</el-descriptions-item>
        <el-descriptions-item label="单位">{{ currentWorkOrder.unit }}</el-descriptions-item>
        <el-descriptions-item label="优先级">{{ getPriorityText(currentWorkOrder.priority) }}</el-descriptions-item>
        <el-descriptions-item label="计划数量">{{ currentWorkOrder.plan_quantity }}</el-descriptions-item>
        <el-descriptions-item label="实际数量">{{ currentWorkOrder.actual_quantity || 0 }}</el-descriptions-item>
        <el-descriptions-item label="合格数量">{{ currentWorkOrder.good_quantity || 0 }}</el-descriptions-item>
        <el-descriptions-item label="不良数量">{{ currentWorkOrder.bad_quantity || 0 }}</el-descriptions-item>
        <el-descriptions-item label="计划开始">{{ currentWorkOrder.start_date }}</el-descriptions-item>
        <el-descriptions-item label="计划结束">{{ currentWorkOrder.end_date }}</el-descriptions-item>
        <el-descriptions-item label="实际开始">{{ currentWorkOrder.actual_start_date || '-' }}</el-descriptions-item>
        <el-descriptions-item label="实际结束">{{ currentWorkOrder.actual_end_date || '-' }}</el-descriptions-item>
        <el-descriptions-item label="操作员">{{ currentWorkOrder.operator_name || '-' }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusTagType(currentWorkOrder.status)">{{ getStatusText(currentWorkOrder.status) }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ currentWorkOrder.remark || '-' }}</el-descriptions-item>
      </el-descriptions>
      <h4 style="margin-top: 20px; margin-bottom: 10px">物料明细</h4>
      <el-table :data="currentWorkOrderItems" border size="small">
        <el-table-column prop="material_name" label="物料名称" />
        <el-table-column prop="specification" label="规格" width="100" />
        <el-table-column prop="unit" label="单位" width="70" align="center" />
        <el-table-column prop="required_quantity" label="需求数量" width="100" align="right" />
        <el-table-column prop="actual_quantity" label="实际数量" width="100" align="right" />
        <el-table-column prop="returned_quantity" label="退回数量" width="100" align="right" />
        <el-table-column prop="unit_price" label="单价" width="100" align="right" />
        <el-table-column prop="amount" label="金额" width="100" align="right" />
      </el-table>
      <h4 style="margin-top: 20px; margin-bottom: 10px">工序明细</h4>
      <el-table :data="currentWorkOrderProcesses" border size="small">
        <el-table-column prop="process_name" label="工序名称" />
        <el-table-column prop="workcenter_name" label="工作中心" width="120" />
        <el-table-column prop="standard_hour" label="标准工时" width="100" align="right" />
        <el-table-column prop="plan_quantity" label="计划数量" width="100" align="right" />
        <el-table-column prop="input_quantity" label="投入数量" width="100" align="right" />
        <el-table-column prop="good_quantity" label="合格数量" width="100" align="right" />
        <el-table-column prop="bad_quantity" label="不良数量" width="100" align="right" />
        <el-table-column prop="actual_hour" label="实际工时" width="100" align="right" />
        <el-table-column label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getProcessStatusTagType(row.status)">{{ getProcessStatusText(row.status) }}</el-tag>
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>

    <el-dialog v-model="processDialogVisible" title="工序进度更新" width="800px">
      <el-table :data="processUpdateData" border size="small">
        <el-table-column prop="process_name" label="工序名称" />
        <el-table-column prop="workcenter_name" label="工作中心" width="120" />
        <el-table-column label="投入数量" width="100" align="right">
          <template #default="{ row }">
            <el-input-number v-model="row.input_quantity" :min="0" style="width: 100%" />
          </template>
        </el-table-column>
        <el-table-column label="合格数量" width="100" align="right">
          <template #default="{ row }">
            <el-input-number v-model="row.good_quantity" :min="0" style="width: 100%" />
          </template>
        </el-table-column>
        <el-table-column label="不良数量" width="100" align="right">
          <template #default="{ row }">
            <el-input-number v-model="row.bad_quantity" :min="0" style="width: 100%" />
          </template>
        </el-table-column>
        <el-table-column label="实际工时" width="100" align="right">
          <template #default="{ row }">
            <el-input-number v-model="row.actual_hour" :min="0" :precision="2" style="width: 100%" />
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-select v-model="row.status" placeholder="状态" style="width: 100%">
              <el-option label="待加工" :value="1" />
              <el-option label="加工中" :value="2" />
              <el-option label="已完成" :value="3" />
            </el-select>
          </template>
        </el-table-column>
      </el-table>
      <template #footer>
        <el-button @click="processDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="processSubmitLoading" @click="handleProcessUpdate">确认更新</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="pickDialogVisible" title="领料" width="800px">
      <el-table :data="pickItems" border size="small">
        <el-table-column prop="material_name" label="物料名称" />
        <el-table-column prop="specification" label="规格" width="100" />
        <el-table-column prop="unit" label="单位" width="70" align="center" />
        <el-table-column prop="required_quantity" label="需求数量" width="100" align="right" />
        <el-table-column prop="actual_quantity" label="已领数量" width="100" align="right" />
        <el-table-column label="本次领料" width="120" align="right">
          <template #default="{ row }">
            <el-input-number v-model="row.pick_quantity" :min="0" style="width: 100%" />
          </template>
        </el-table-column>
        <el-table-column label="批次号" width="120">
          <template #default="{ row }">
            <el-input v-model="row.batch_no" placeholder="批次号" />
          </template>
        </el-table-column>
      </el-table>
      <template #footer>
        <el-button @click="pickDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="pickSubmitLoading" @click="handlePick">确认领料</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="returnDialogVisible" title="退料" width="800px">
      <el-table :data="returnItems" border size="small">
        <el-table-column prop="material_name" label="物料名称" />
        <el-table-column prop="specification" label="规格" width="100" />
        <el-table-column prop="unit" label="单位" width="70" align="center" />
        <el-table-column prop="actual_quantity" label="已领数量" width="100" align="right" />
        <el-table-column label="退回数量" width="120" align="right">
          <template #default="{ row }">
            <el-input-number v-model="row.return_quantity" :min="0" style="width: 100%" />
          </template>
        </el-table-column>
        <el-table-column label="批次号" width="120">
          <template #default="{ row }">
            <el-input v-model="row.batch_no" placeholder="批次号" />
          </template>
        </el-table-column>
      </el-table>
      <template #footer>
        <el-button @click="returnDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="returnSubmitLoading" @click="handleReturn">确认退料</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="stockInDialogVisible" title="完工入库" width="600px">
      <el-form ref="stockInFormRef" :model="stockInForm" :rules="stockInRules" label-width="100px">
        <el-form-item label="入库数量" prop="quantity">
          <el-input-number v-model="stockInForm.quantity" :min="1" style="width: 100%" />
        </el-form-item>
        <el-form-item label="仓库" prop="warehouse_id">
          <el-select v-model="stockInForm.warehouse_id" placeholder="请选择仓库" style="width: 100%">
            <el-option
              v-for="warehouse in warehouses"
              :key="warehouse.id"
              :label="warehouse.warehouse_name"
              :value="warehouse.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="库位" prop="location_id">
          <el-select v-model="stockInForm.location_id" placeholder="请选择库位" style="width: 100%">
            <el-option
              v-for="location in locations"
              :key="location.id"
              :label="location.location_name"
              :value="location.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="批次号" prop="batch_no">
          <el-input v-model="stockInForm.batch_no" placeholder="批次号" />
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="stockInForm.remark" type="textarea" :rows="2" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="stockInDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="stockInSubmitLoading" @click="handleStockIn">确认入库</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { Search, Plus, View } from '@element-plus/icons-vue'
import {
  getWorkOrderList,
  getWorkOrderById,
  createWorkOrder,
  updateWorkOrder,
  deleteWorkOrder,
  startWorkOrder,
  completeWorkOrder,
  updateWorkOrderProcess,
  pickMaterial,
  returnMaterial,
  stockInWorkOrder,
  getProductionPlanList,
  getProcessList,
  getWorkcenterList
} from '@/api/manufacturing'
import { getProductList } from '@/api/purchase'
import { getMaterialList, getWarehouseList, getWarehouseLocationList } from '@/api/inventory'

interface WorkOrderItem {
  id: number
  work_order_no: string
  plan_no: string
  product_id: number
  product_name: string
  specification: string
  unit: string
  plan_quantity: number
  actual_quantity: number
  good_quantity: number
  bad_quantity: number
  start_date: string
  end_date: string
  actual_start_date: string
  actual_end_date: string
  priority: number
  status: number
  operator_name: string
  remark: string
  items?: any[]
  processes?: any[]
}

const loading = ref(false)
const submitLoading = ref(false)
const processSubmitLoading = ref(false)
const pickSubmitLoading = ref(false)
const returnSubmitLoading = ref(false)
const stockInSubmitLoading = ref(false)
const dialogVisible = ref(false)
const detailVisible = ref(false)
const processDialogVisible = ref(false)
const pickDialogVisible = ref(false)
const returnDialogVisible = ref(false)
const stockInDialogVisible = ref(false)
const searchKey = ref('')
const currentId = ref(0)
const isEdit = ref(false)

const workOrders = ref<WorkOrderItem[]>([])
const plans = ref<any[]>([])
const products = ref<any[]>([])
const materials = ref<any[]>([])
const processes = ref<any[]>([])
const workcenters = ref<any[]>([])
const warehouses = ref<any[]>([])
const locations = ref<any[]>([])
const currentWorkOrder = ref<any>(null)
const currentWorkOrderItems = ref<any[]>([])
const currentWorkOrderProcesses = ref<any[]>([])
const processUpdateData = ref<any[]>([])
const pickItems = ref<any[]>([])
const returnItems = ref<any[]>([])

const formRef = ref<FormInstance>()
const stockInFormRef = ref<FormInstance>()

const form = reactive({
  work_order_no: '',
  plan_no: '',
  product_id: null as unknown as number,
  product_name: '',
  specification: '',
  unit: '',
  plan_quantity: 1,
  actual_quantity: 0,
  good_quantity: 0,
  bad_quantity: 0,
  start_date: '',
  end_date: '',
  actual_start_date: '',
  actual_end_date: '',
  priority: 2,
  operator_name: '',
  remark: '',
  items: [] as any[],
  processes: [] as any[]
})

const stockInForm = reactive({
  quantity: 1,
  warehouse_id: null as unknown as number,
  location_id: null as unknown as number,
  batch_no: '',
  remark: ''
})

const rules: FormRules = {
  work_order_no: [{ required: true, message: '请输入工单编号', trigger: 'blur' }],
  product_id: [{ required: true, message: '请选择产品', trigger: 'change' }],
  plan_quantity: [{ required: true, message: '请输入计划数量', trigger: 'blur' }],
  start_date: [{ required: true, message: '请选择计划开始日期', trigger: 'change' }],
  end_date: [{ required: true, message: '请选择计划结束日期', trigger: 'change' }]
}

const stockInRules: FormRules = {
  quantity: [{ required: true, message: '请输入入库数量', trigger: 'blur' }],
  warehouse_id: [{ required: true, message: '请选择仓库', trigger: 'change' }],
  location_id: [{ required: true, message: '请选择库位', trigger: 'change' }]
}

const filteredWorkOrders = computed(() => {
  if (!searchKey.value) return workOrders.value
  return workOrders.value.filter(o =>
    o.work_order_no.includes(searchKey.value) || o.product_name.includes(searchKey.value)
  )
})

type TagType = 'primary' | 'success' | 'warning' | 'info' | 'danger'

function getStatusTagType(status: number): TagType {
  const map: Record<number, TagType> = {
    1: 'warning',
    2: 'primary',
    3: 'success',
    4: 'info'
  }
  return map[status] || 'info'
}

function getStatusText(status: number): string {
  const map: Record<number, string> = {
    1: '待排产',
    2: '生产中',
    3: '已完工',
    4: '已关闭'
  }
  return map[status] || '未知'
}

function getPriorityText(priority: number): string {
  const map: Record<number, string> = {
    1: '高',
    2: '中',
    3: '低'
  }
  return map[priority] || '未知'
}

function getProcessStatusTagType(status: number): TagType {
  const map: Record<number, TagType> = {
    1: 'warning',
    2: 'primary',
    3: 'success'
  }
  return map[status] || 'info'
}

function getProcessStatusText(status: number): string {
  const map: Record<number, string> = {
    1: '待加工',
    2: '加工中',
    3: '已完成'
  }
  return map[status] || '未知'
}

async function loadWorkOrders() {
  loading.value = true
  try {
    const res: any = await getWorkOrderList()
    workOrders.value = res.data || []
  } catch {
    ElMessage.error('获取工单列表失败')
  } finally {
    loading.value = false
  }
}

async function loadPlans() {
  try {
    const res: any = await getProductionPlanList()
    plans.value = res.data || []
  } catch {
    ElMessage.error('获取计划列表失败')
  }
}

async function loadProducts() {
  try {
    const res: any = await getProductList()
    products.value = res.data || []
  } catch {
    ElMessage.error('获取产品列表失败')
  }
}

async function loadMaterials() {
  try {
    const res: any = await getMaterialList()
    materials.value = res.data || []
  } catch {
    ElMessage.error('获取物料列表失败')
  }
}

async function loadProcesses() {
  try {
    const res: any = await getProcessList()
    processes.value = res.data || []
  } catch {
    ElMessage.error('获取工序列表失败')
  }
}

async function loadWorkcenters() {
  try {
    const res: any = await getWorkcenterList()
    workcenters.value = res.data || []
  } catch {
    ElMessage.error('获取工作中心列表失败')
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

function openDialog(row?: WorkOrderItem) {
  if (row) {
    isEdit.value = true
    currentId.value = row.id
    form.work_order_no = row.work_order_no
    form.plan_no = row.plan_no
    form.product_id = row.product_id
    form.product_name = row.product_name
    form.specification = row.specification
    form.unit = row.unit
    form.plan_quantity = row.plan_quantity
    form.actual_quantity = row.actual_quantity || 0
    form.good_quantity = row.good_quantity || 0
    form.bad_quantity = row.bad_quantity || 0
    form.start_date = row.start_date
    form.end_date = row.end_date
    form.actual_start_date = row.actual_start_date || ''
    form.actual_end_date = row.actual_end_date || ''
    form.priority = row.priority
    form.operator_name = row.operator_name || ''
    form.remark = row.remark || ''
    form.items = row.items ? [...row.items] : []
    form.processes = row.processes ? [...row.processes] : []
  } else {
    isEdit.value = false
    currentId.value = 0
  }
  dialogVisible.value = true
}

function resetForm() {
  form.work_order_no = ''
  form.plan_no = ''
  form.product_id = null as unknown as number
  form.product_name = ''
  form.specification = ''
  form.unit = ''
  form.plan_quantity = 1
  form.actual_quantity = 0
  form.good_quantity = 0
  form.bad_quantity = 0
  form.start_date = ''
  form.end_date = ''
  form.actual_start_date = ''
  form.actual_end_date = ''
  form.priority = 2
  form.operator_name = ''
  form.remark = ''
  form.items = []
  form.processes = []
  isEdit.value = false
  currentId.value = 0
  formRef.value?.resetFields()
}

function onPlanChange() {
}

function onProductChange() {
  const product = products.value.find(p => p.id === form.product_id)
  if (product) {
    form.product_name = product.product_name
    form.specification = product.specification || ''
    form.unit = product.unit || ''
  }
}

function onMaterialChange(row: any) {
  const material = materials.value.find(m => m.id === row.material_id)
  if (material) {
    row.material_name = material.material_name
    row.specification = material.specification || ''
    row.unit = material.unit || ''
    row.unit_price = material.unit_price || 0
    calculateAmount(row)
  }
}

function onProcessChange(row: any) {
  const process = processes.value.find(p => p.id === row.process_id)
  if (process) {
    row.process_name = process.process_name
    row.standard_hour = process.standard_hour || 0
  }
}

function calculateAmount(row: any) {
  row.amount = (row.actual_quantity || 0) * (row.unit_price || 0)
}

function addItem() {
  form.items.push({
    material_id: null,
    material_name: '',
    specification: '',
    unit: '',
    required_quantity: 0,
    actual_quantity: 0,
    returned_quantity: 0,
    unit_price: 0,
    amount: 0
  })
}

function removeItem(index: number) {
  form.items.splice(index, 1)
}

function addProcess() {
  form.processes.push({
    process_id: null,
    process_name: '',
    workcenter_name: '',
    standard_hour: 0,
    plan_quantity: 0,
    input_quantity: 0,
    good_quantity: 0,
    bad_quantity: 0,
    actual_hour: 0,
    status: 1,
    sort: form.processes.length + 1
  })
}

function removeProcess(index: number) {
  form.processes.splice(index, 1)
}

async function handleSubmit() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  submitLoading.value = true
  try {
    if (isEdit.value) {
      await updateWorkOrder(currentId.value, form, form.items, form.processes)
      ElMessage.success('更新成功')
    } else {
      await createWorkOrder({ ...form, status: 1 }, form.items, form.processes)
      ElMessage.success('创建成功')
    }
    dialogVisible.value = false
    loadWorkOrders()
  } catch {
  } finally {
    submitLoading.value = false
  }
}

async function viewDetail(row: WorkOrderItem) {
  try {
    const res: any = await getWorkOrderById(row.id)
    currentWorkOrder.value = row
    currentWorkOrderItems.value = res.data?.items || []
    currentWorkOrderProcesses.value = res.data?.processes || []
    detailVisible.value = true
  } catch {
    ElMessage.error('获取详情失败')
  }
}

async function handleStart(row: WorkOrderItem) {
  try {
    await ElMessageBox.confirm(`确认开工单「${row.work_order_no}」？`, '提示', { type: 'warning' })
    await startWorkOrder(row.id)
    ElMessage.success('开工成功')
    loadWorkOrders()
  } catch {
  }
}

async function handleComplete(row: WorkOrderItem) {
  try {
    await ElMessageBox.confirm(`确认完工单「${row.work_order_no}」？`, '提示', { type: 'warning' })
    await completeWorkOrder(row.id)
    ElMessage.success('完工成功')
    loadWorkOrders()
  } catch {
  }
}

function openProcessDialog(row: WorkOrderItem) {
  currentId.value = row.id
  processUpdateData.value = row.processes ? row.processes.map((p: any) => ({ ...p })) : []
  processDialogVisible.value = true
}

async function handleProcessUpdate() {
  processSubmitLoading.value = true
  try {
    for (const process of processUpdateData.value) {
      await updateWorkOrderProcess(currentId.value, process)
    }
    ElMessage.success('工序进度更新成功')
    processDialogVisible.value = false
    loadWorkOrders()
  } catch {
  } finally {
    processSubmitLoading.value = false
  }
}

function openPickDialog(row: WorkOrderItem) {
  currentId.value = row.id
  pickItems.value = row.items ? row.items.map((i: any) => ({
    ...i,
    pick_quantity: 0,
    batch_no: ''
  })) : []
  pickDialogVisible.value = true
}

async function handlePick() {
  const items = pickItems.value.filter((i: any) => i.pick_quantity > 0)
  if (items.length === 0) {
    ElMessage.warning('请填写领料数量')
    return
  }
  pickSubmitLoading.value = true
  try {
    await pickMaterial(currentId.value, items)
    ElMessage.success('领料成功')
    pickDialogVisible.value = false
    loadWorkOrders()
  } catch {
  } finally {
    pickSubmitLoading.value = false
  }
}

function openReturnDialog(row: WorkOrderItem) {
  currentId.value = row.id
  returnItems.value = row.items ? row.items.filter((i: any) => i.actual_quantity > 0).map((i: any) => ({
    ...i,
    return_quantity: 0,
    batch_no: ''
  })) : []
  returnDialogVisible.value = true
}

async function handleReturn() {
  const items = returnItems.value.filter((i: any) => i.return_quantity > 0)
  if (items.length === 0) {
    ElMessage.warning('请填写退料数量')
    return
  }
  returnSubmitLoading.value = true
  try {
    await returnMaterial(currentId.value, items)
    ElMessage.success('退料成功')
    returnDialogVisible.value = false
    loadWorkOrders()
  } catch {
  } finally {
    returnSubmitLoading.value = false
  }
}

function openStockInDialog(row: WorkOrderItem) {
  currentId.value = row.id
  stockInForm.quantity = row.plan_quantity
  stockInForm.warehouse_id = null as unknown as number
  stockInForm.location_id = null as unknown as number
  stockInForm.batch_no = ''
  stockInForm.remark = ''
  stockInDialogVisible.value = true
}

async function handleStockIn() {
  const valid = await stockInFormRef.value?.validate().catch(() => false)
  if (!valid) return

  stockInSubmitLoading.value = true
  try {
    await stockInWorkOrder(currentId.value, stockInForm)
    ElMessage.success('完工入库成功')
    stockInDialogVisible.value = false
    loadWorkOrders()
  } catch {
  } finally {
    stockInSubmitLoading.value = false
  }
}

async function handleDelete(row: WorkOrderItem) {
  try {
    await ElMessageBox.confirm(`确认删除工单「${row.work_order_no}」？`, '提示', { type: 'warning' })
    await deleteWorkOrder(row.id)
    ElMessage.success('删除成功')
    loadWorkOrders()
  } catch {
  }
}

onMounted(() => {
  loadWorkOrders()
  loadPlans()
  loadProducts()
  loadMaterials()
  loadProcesses()
  loadWorkcenters()
  loadWarehouses()
  loadLocations()
})
</script>

<style scoped>
.work-order-container {
  padding: 20px;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

h4 {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}
</style>
