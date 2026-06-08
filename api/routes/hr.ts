import { Router, type Request, type Response } from 'express'
import * as hrService from '../service/hrService.js'
import { success, fail } from '../utils/response.js'
import { authMiddleware } from '../middleware/auth.js'
import { rbacMiddleware } from '../middleware/rbac.js'

const router = Router()

router.use(authMiddleware)

function parseQueryParams(req: Request): any {
  const params: any = {}
  if (req.query.keyword) params.keyword = String(req.query.keyword)
  if (req.query.status !== undefined && req.query.status !== null && req.query.status !== '') {
    params.status = Number(req.query.status)
  }
  if (req.query.page) params.page = Number(req.query.page)
  if (req.query.pageSize) params.pageSize = Number(req.query.pageSize)
  if (req.query.dept_id) params.dept_id = Number(req.query.dept_id)
  if (req.query.position_id) params.position_id = Number(req.query.position_id)
  if (req.query.contract_type) params.contract_type = String(req.query.contract_type)
  if (req.query.leave_type) params.leave_type = String(req.query.leave_type)
  if (req.query.provider_type) params.provider_type = String(req.query.provider_type)
  if (req.query.interface_type) params.interface_type = String(req.query.interface_type)
  if (req.query.instance_type) params.instance_type = String(req.query.instance_type)
  if (req.query.flow_type) params.flow_type = String(req.query.flow_type)
  if (req.query.start_date) params.start_date = String(req.query.start_date)
  if (req.query.end_date) params.end_date = String(req.query.end_date)
  if (req.query.action) params.action = String(req.query.action)
  return params
}

// ==================== Position 岗位管理 ====================
router.get('/positions', rbacMiddleware('hr:position:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const list = await hrService.getPositionList(parseQueryParams(req))
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/positions/:id', rbacMiddleware('hr:position:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const position = await hrService.getPositionById(id)
    success(res, position)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/positions', rbacMiddleware('hr:position:add'), async (req: Request, res: Response): Promise<void> => {
  try {
    const { position_code, position_name } = req.body
    if (!position_code || !position_name) {
      fail(res, '岗位编码和名称不能为空')
      return
    }
    const id = await hrService.createPosition(req.body)
    success(res, { id })
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/positions/:id', rbacMiddleware('hr:position:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await hrService.updatePosition(id, req.body)
    success(res, null, '更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.delete('/positions/:id', rbacMiddleware('hr:position:delete'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await hrService.deletePosition(id)
    success(res, null, '删除成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

// ==================== Position Level 职级管理 ====================
router.get('/position-levels', rbacMiddleware('hr:positionLevel:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const list = await hrService.getPositionLevelList(parseQueryParams(req))
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/position-levels/:id', rbacMiddleware('hr:positionLevel:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const level = await hrService.getPositionLevelById(id)
    success(res, level)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/position-levels', rbacMiddleware('hr:positionLevel:add'), async (req: Request, res: Response): Promise<void> => {
  try {
    const { level_code, level_name } = req.body
    if (!level_code || !level_name) {
      fail(res, '职级编码和名称不能为空')
      return
    }
    const id = await hrService.createPositionLevel(req.body)
    success(res, { id })
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/position-levels/:id', rbacMiddleware('hr:positionLevel:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await hrService.updatePositionLevel(id, req.body)
    success(res, null, '更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.delete('/position-levels/:id', rbacMiddleware('hr:positionLevel:delete'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await hrService.deletePositionLevel(id)
    success(res, null, '删除成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

// ==================== Employee Profile 员工档案 (同时支持 /employee-profiles 和 /employee-details) ====================
const employeeProfileListHandler = async (req: Request, res: Response): Promise<void> => {
  try {
    const list = await hrService.getEmployeeDetailList(parseQueryParams(req))
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
}

const employeeProfileGetHandler = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const detail = await hrService.getEmployeeDetailByEmpId(id)
    success(res, detail)
  } catch (error: any) {
    fail(res, error.message)
  }
}

const employeeProfileGetByEmpHandler = async (req: Request, res: Response): Promise<void> => {
  try {
    const empId = Number(req.params.empId)
    const detail = await hrService.getEmployeeDetailByEmpId(empId)
    success(res, detail)
  } catch (error: any) {
    fail(res, error.message)
  }
}

const employeeProfileCreateHandler = async (req: Request, res: Response): Promise<void> => {
  try {
    const { emp_id, emp_name, emp_no, dept_id } = req.body
    if (!emp_id && (!emp_name || !emp_no || !dept_id)) {
      fail(res, '请填写员工姓名、工号、部门，或提供员工ID')
      return
    }
    const id = await hrService.createEmployeeDetail(req.body)
    success(res, { id })
  } catch (error: any) {
    fail(res, error.message)
  }
}

const employeeProfileUpdateHandler = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await hrService.updateEmployeeDetail(id, req.body)
    success(res, null, '更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
}

const employeeProfileDeleteHandler = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await hrService.deleteEmployeeDetail(id)
    success(res, null, '删除成功')
  } catch (error: any) {
    fail(res, error.message)
  }
}

// 旧路径 /employee-details
router.get('/employee-details', rbacMiddleware('hr:employeeDetail:list'), employeeProfileListHandler)
router.get('/employee-details/:id', rbacMiddleware('hr:employeeDetail:list'), employeeProfileGetHandler)
router.get('/employee-details/emp/:empId', rbacMiddleware('hr:employeeDetail:list'), employeeProfileGetByEmpHandler)
router.post('/employee-details', rbacMiddleware('hr:employeeDetail:add'), employeeProfileCreateHandler)
router.put('/employee-details/:id', rbacMiddleware('hr:employeeDetail:edit'), employeeProfileUpdateHandler)
router.delete('/employee-details/:id', rbacMiddleware('hr:employeeDetail:delete'), employeeProfileDeleteHandler)

// 新路径 /employee-profiles (前端使用)
router.get('/employee-profiles', rbacMiddleware('hr:employeeDetail:list'), employeeProfileListHandler)
router.get('/employee-profiles/:id', rbacMiddleware('hr:employeeDetail:list'), employeeProfileGetHandler)
router.get('/employee-profiles/emp/:empId', rbacMiddleware('hr:employeeDetail:list'), employeeProfileGetByEmpHandler)
router.post('/employee-profiles', rbacMiddleware('hr:employeeDetail:add'), employeeProfileCreateHandler)
router.put('/employee-profiles/:id', rbacMiddleware('hr:employeeDetail:edit'), employeeProfileUpdateHandler)
router.delete('/employee-profiles/:id', rbacMiddleware('hr:employeeDetail:delete'), employeeProfileDeleteHandler)

// ==================== Contract 合同管理 ====================
router.get('/contracts', rbacMiddleware('hr:contract:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const list = await hrService.getContractList(parseQueryParams(req))
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/contracts/:id', rbacMiddleware('hr:contract:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const contract = await hrService.getContractById(id)
    success(res, contract)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/contracts/emp/:empId', rbacMiddleware('hr:contract:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const empId = Number(req.params.empId)
    const list = await hrService.getContractsByEmpId(empId)
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/contracts/expiring/warning', rbacMiddleware('hr:contract:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const days = req.query.days ? Number(req.query.days) : 30
    const list = await hrService.getExpiringContracts(days)
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/contracts', rbacMiddleware('hr:contract:add'), async (req: Request, res: Response): Promise<void> => {
  try {
    const { emp_id, contract_type, start_date } = req.body
    if (!emp_id || !contract_type || !start_date) {
      fail(res, '员工ID、合同类型、开始日期不能为空')
      return
    }
    const id = await hrService.createContract(req.body)
    success(res, { id })
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/contracts/:id', rbacMiddleware('hr:contract:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await hrService.updateContract(id, req.body)
    success(res, null, '更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.delete('/contracts/:id', rbacMiddleware('hr:contract:delete'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await hrService.deleteContract(id)
    success(res, null, '删除成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

// ==================== Attendance Config 考勤配置 (同时支持 /attendance-configs 和 /attendance-interfaces) ====================
const attendanceListHandler = async (req: Request, res: Response): Promise<void> => {
  try {
    const list = await hrService.getAttendanceInterfaceList(parseQueryParams(req))
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
}

const attendanceGetHandler = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const config = await hrService.getAttendanceInterfaceById(id)
    success(res, config)
  } catch (error: any) {
    fail(res, error.message)
  }
}

const attendanceCreateHandler = async (req: Request, res: Response): Promise<void> => {
  try {
    const configName = req.body.config_name || req.body.interface_name
    if (!configName) {
      fail(res, '配置名称不能为空')
      return
    }
    const id = await hrService.createAttendanceInterface(req.body)
    success(res, { id })
  } catch (error: any) {
    fail(res, error.message)
  }
}

const attendanceUpdateHandler = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await hrService.updateAttendanceInterface(id, req.body)
    success(res, null, '更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
}

const attendanceDeleteHandler = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await hrService.deleteAttendanceInterface(id)
    success(res, null, '删除成功')
  } catch (error: any) {
    fail(res, error.message)
  }
}

const attendanceTestHandler = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const result = await hrService.testAttendanceConnection(id)
    success(res, { connected: result })
  } catch (error: any) {
    fail(res, error.message)
  }
}

// 旧路径 /attendance-interfaces
router.get('/attendance-interfaces', rbacMiddleware('hr:attendanceInterface:list'), attendanceListHandler)
router.get('/attendance-interfaces/:id', rbacMiddleware('hr:attendanceInterface:list'), attendanceGetHandler)
router.post('/attendance-interfaces', rbacMiddleware('hr:attendanceInterface:add'), attendanceCreateHandler)
router.put('/attendance-interfaces/:id', rbacMiddleware('hr:attendanceInterface:edit'), attendanceUpdateHandler)
router.delete('/attendance-interfaces/:id', rbacMiddleware('hr:attendanceInterface:delete'), attendanceDeleteHandler)
router.post('/attendance-interfaces/:id/test', rbacMiddleware('hr:attendanceInterface:edit'), attendanceTestHandler)

// 新路径 /attendance-configs (前端使用)
router.get('/attendance-configs', rbacMiddleware('hr:attendanceInterface:list'), attendanceListHandler)
router.get('/attendance-configs/:id', rbacMiddleware('hr:attendanceInterface:list'), attendanceGetHandler)
router.post('/attendance-configs', rbacMiddleware('hr:attendanceInterface:add'), attendanceCreateHandler)
router.put('/attendance-configs/:id', rbacMiddleware('hr:attendanceInterface:edit'), attendanceUpdateHandler)
router.delete('/attendance-configs/:id', rbacMiddleware('hr:attendanceInterface:delete'), attendanceDeleteHandler)
router.post('/attendance-configs/:id/test', rbacMiddleware('hr:attendanceInterface:edit'), attendanceTestHandler)

// ==================== Approval Flow 审批流程 ====================
router.get('/approval-flows', rbacMiddleware('hr:approvalFlow:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const list = await hrService.getApprovalFlowList(parseQueryParams(req))
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/approval-flows/:id', rbacMiddleware('hr:approvalFlow:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const flow = await hrService.getApprovalFlowById(id)
    success(res, flow)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/approval-flows', rbacMiddleware('hr:approvalFlow:add'), async (req: Request, res: Response): Promise<void> => {
  try {
    const data = req.body.data || req.body
    const nodes = req.body.nodes || []
    if (!data?.flow_code || !data?.flow_name) {
      fail(res, '流程编码和名称不能为空')
      return
    }
    const id = await hrService.createApprovalFlow(data, nodes)
    success(res, { id })
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/approval-flows/:id', rbacMiddleware('hr:approvalFlow:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await hrService.updateApprovalFlow(id, req.body)
    success(res, null, '更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.delete('/approval-flows/:id', rbacMiddleware('hr:approvalFlow:delete'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await hrService.deleteApprovalFlow(id)
    success(res, null, '删除成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

// ==================== Approval Flow Nodes 审批流程节点 (同时支持两种路径) ====================
const approvalNodesListHandler = async (req: Request, res: Response): Promise<void> => {
  try {
    const flowId = Number(req.params.flowId)
    const nodes = await hrService.getApprovalNodesByFlowId(flowId)
    success(res, nodes)
  } catch (error: any) {
    fail(res, error.message)
  }
}

const approvalNodeCreateHandler = async (req: Request, res: Response): Promise<void> => {
  try {
    const flowId = req.params.flowId ? Number(req.params.flowId) : req.body.flow_id
    const data = { ...req.body, flow_id: flowId }
    const id = await hrService.createApprovalNode(data)
    success(res, { id })
  } catch (error: any) {
    fail(res, error.message)
  }
}

const approvalNodeUpdateHandler = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.nodeId || req.params.id)
    await hrService.updateApprovalNode(id, req.body)
    success(res, null, '更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
}

const approvalNodeDeleteHandler = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.nodeId || req.params.id)
    await hrService.deleteApprovalNode(id)
    success(res, null, '删除成功')
  } catch (error: any) {
    fail(res, error.message)
  }
}

// 路径 1: /approval-flows/:flowId/nodes (前端使用)
router.get('/approval-flows/:flowId/nodes', rbacMiddleware('hr:approvalFlow:list'), approvalNodesListHandler)
router.post('/approval-flows/:flowId/nodes', rbacMiddleware('hr:approvalFlow:add'), approvalNodeCreateHandler)
router.put('/approval-flows/:flowId/nodes/:nodeId', rbacMiddleware('hr:approvalFlow:edit'), approvalNodeUpdateHandler)
router.delete('/approval-flows/:flowId/nodes/:nodeId', rbacMiddleware('hr:approvalFlow:delete'), approvalNodeDeleteHandler)

// 路径 2: /approval-nodes (旧路径)
router.get('/approval-nodes/flow/:flowId', rbacMiddleware('hr:approvalFlow:list'), approvalNodesListHandler)
router.post('/approval-nodes', rbacMiddleware('hr:approvalFlow:add'), approvalNodeCreateHandler)
router.put('/approval-nodes/:id', rbacMiddleware('hr:approvalFlow:edit'), approvalNodeUpdateHandler)
router.delete('/approval-nodes/:id', rbacMiddleware('hr:approvalFlow:delete'), approvalNodeDeleteHandler)

// ==================== My Approval 我的审批 (前端: /my-approval/*, 旧路径: /approval-instances/*) ====================
const myApprovalTodoHandler = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId
    if (!userId) {
      fail(res, '用户信息不存在')
      return
    }
    const list = await hrService.getApprovalInstancesTodo(userId, parseQueryParams(req))
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
}

const myApprovalDoneHandler = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId
    if (!userId) {
      fail(res, '用户信息不存在')
      return
    }
    const list = await hrService.getApprovalInstancesDone(userId, parseQueryParams(req))
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
}

const myApprovalInitiatedHandler = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId
    if (!userId) {
      fail(res, '用户信息不存在')
      return
    }
    const list = await hrService.getMyApprovalInstances(userId, parseQueryParams(req))
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
}

// 前端路径: /my-approval/*
router.get('/my-approval/todo', rbacMiddleware('hr:approvalInstance:list'), myApprovalTodoHandler)
router.get('/my-approval/done', rbacMiddleware('hr:approvalInstance:list'), myApprovalDoneHandler)
router.get('/my-approval/initiated', rbacMiddleware('hr:approvalInstance:list'), myApprovalInitiatedHandler)

// 旧路径: /approval-instances/*
router.get('/approval-instances/todo', rbacMiddleware('hr:approvalInstance:list'), myApprovalTodoHandler)
router.get('/approval-instances/done', rbacMiddleware('hr:approvalInstance:list'), myApprovalDoneHandler)
router.get('/approval-instances/my', rbacMiddleware('hr:approvalInstance:list'), myApprovalInitiatedHandler)

// ==================== Approval Instance 审批实例 ====================
router.get('/approval-instances', rbacMiddleware('hr:approvalInstance:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const list = await hrService.getApprovalInstanceList(parseQueryParams(req))
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/approval-instances/:id', rbacMiddleware('hr:approvalInstance:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const instance = await hrService.getApprovalInstanceById(id)
    success(res, instance)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/approval-instances/:id/records', rbacMiddleware('hr:approvalInstance:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const records = await hrService.getApprovalRecordList(id)
    success(res, records)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/approval-instances', rbacMiddleware('hr:approvalInstance:add'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = await hrService.startApprovalInstance(req.body)
    success(res, { id })
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/approval-instances/:id/approve', rbacMiddleware('hr:approvalInstance:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const userId = req.user?.userId
    const username = req.user?.username
    if (!userId || !username) {
      fail(res, '用户信息不存在')
      return
    }
    const { comment } = req.body
    await hrService.approveInstance(id, userId, username, comment || '')
    success(res, null, '审批通过')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/approval-instances/:id/reject', rbacMiddleware('hr:approvalInstance:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const userId = req.user?.userId
    const username = req.user?.username
    if (!userId || !username) {
      fail(res, '用户信息不存在')
      return
    }
    const { comment } = req.body
    await hrService.rejectInstance(id, userId, username, comment || '')
    success(res, null, '审批驳回')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.delete('/approval-instances/:id', rbacMiddleware('hr:approvalInstance:delete'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await hrService.deleteApprovalInstance(id)
    success(res, null, '删除成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

// ==================== Leave Request 请假申请 ====================
router.get('/leave-requests', rbacMiddleware('hr:leave:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const list = await hrService.getLeaveRequestList(parseQueryParams(req))
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/leave-requests/:id', rbacMiddleware('hr:leave:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const leave = await hrService.getLeaveRequestById(id)
    success(res, leave)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/leave-requests/emp/:empId', rbacMiddleware('hr:leave:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const empId = Number(req.params.empId)
    const list = await hrService.getLeaveRequestsByEmpId(empId)
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/leave-requests', rbacMiddleware('hr:leave:add'), async (req: Request, res: Response): Promise<void> => {
  try {
    const { emp_id, leave_type, start_date, end_date } = req.body
    if (!emp_id || !leave_type || !start_date || !end_date) {
      fail(res, '员工ID、请假类型、开始日期、结束日期不能为空')
      return
    }
    const id = await hrService.createLeaveRequest(req.body)
    success(res, { id })
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/leave-requests/:id', rbacMiddleware('hr:leave:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await hrService.updateLeaveRequest(id, req.body)
    success(res, null, '更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.delete('/leave-requests/:id', rbacMiddleware('hr:leave:delete'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await hrService.deleteLeaveRequest(id)
    success(res, null, '删除成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/leave-requests/:id/cancel', rbacMiddleware('hr:leave:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await hrService.cancelLeaveRequest(id)
    success(res, null, '撤销成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/leave-requests/:id/submit', rbacMiddleware('hr:leave:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const userId = req.user?.userId
    const username = req.user?.username
    const { dept_id } = req.body
    if (!userId || !username) {
      fail(res, '用户信息不存在')
      return
    }
    const instanceId = await hrService.submitLeaveRequestForApproval(id, userId, username, dept_id)
    success(res, { instanceId }, '提交审批成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

export default router
