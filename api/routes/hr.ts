import { Router, type Request, type Response } from 'express'
import * as hrService from '../service/hrService.js'
import { success, fail } from '../utils/response.js'
import { authMiddleware } from '../middleware/auth.js'
import { rbacMiddleware } from '../middleware/rbac.js'

const router = Router()

router.use(authMiddleware)

router.get('/positions', rbacMiddleware('hr:position:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await hrService.getPositionList()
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

router.get('/position-levels', rbacMiddleware('hr:positionLevel:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await hrService.getPositionLevelList()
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

router.get('/employee-details', rbacMiddleware('hr:employeeDetail:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await hrService.getEmployeeDetailList()
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/employee-details/emp/:empId', rbacMiddleware('hr:employeeDetail:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const empId = Number(req.params.empId)
    const detail = await hrService.getEmployeeDetailByEmpId(empId)
    success(res, detail)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/employee-details', rbacMiddleware('hr:employeeDetail:add'), async (req: Request, res: Response): Promise<void> => {
  try {
    const { emp_id } = req.body
    if (!emp_id) {
      fail(res, '员工ID不能为空')
      return
    }
    const id = await hrService.createEmployeeDetail(req.body)
    success(res, { id })
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/employee-details/:id', rbacMiddleware('hr:employeeDetail:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await hrService.updateEmployeeDetail(id, req.body)
    success(res, null, '更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.delete('/employee-details/:id', rbacMiddleware('hr:employeeDetail:delete'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await hrService.deleteEmployeeDetail(id)
    success(res, null, '删除成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/contracts', rbacMiddleware('hr:contract:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await hrService.getContractList()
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

router.get('/attendance-interfaces', rbacMiddleware('hr:attendanceInterface:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await hrService.getAttendanceInterfaceList()
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/attendance-interfaces/:id', rbacMiddleware('hr:attendanceInterface:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const config = await hrService.getAttendanceInterfaceById(id)
    success(res, config)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/attendance-interfaces', rbacMiddleware('hr:attendanceInterface:add'), async (req: Request, res: Response): Promise<void> => {
  try {
    const { interface_code, interface_name } = req.body
    if (!interface_code || !interface_name) {
      fail(res, '接口编码和名称不能为空')
      return
    }
    const id = await hrService.createAttendanceInterface(req.body)
    success(res, { id })
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/attendance-interfaces/:id', rbacMiddleware('hr:attendanceInterface:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await hrService.updateAttendanceInterface(id, req.body)
    success(res, null, '更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.delete('/attendance-interfaces/:id', rbacMiddleware('hr:attendanceInterface:delete'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await hrService.deleteAttendanceInterface(id)
    success(res, null, '删除成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/approval-flows', rbacMiddleware('hr:approvalFlow:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await hrService.getApprovalFlowList()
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
    const { data, nodes } = req.body
    if (!data?.flow_code || !data?.flow_name) {
      fail(res, '流程编码和名称不能为空')
      return
    }
    const id = await hrService.createApprovalFlow(data, nodes || [])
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

router.get('/approval-flows/:flowId/nodes', rbacMiddleware('hr:approvalFlow:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const flowId = Number(req.params.flowId)
    const nodes = await hrService.getApprovalNodesByFlowId(flowId)
    success(res, nodes)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/approval-nodes', rbacMiddleware('hr:approvalFlow:add'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = await hrService.createApprovalNode(req.body)
    success(res, { id })
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/approval-nodes/:id', rbacMiddleware('hr:approvalFlow:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await hrService.updateApprovalNode(id, req.body)
    success(res, null, '更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.delete('/approval-nodes/:id', rbacMiddleware('hr:approvalFlow:delete'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await hrService.deleteApprovalNode(id)
    success(res, null, '删除成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/approval-instances/my', rbacMiddleware('hr:approvalInstance:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId
    if (!userId) {
      fail(res, '用户信息不存在')
      return
    }
    const list = await hrService.getMyApprovalInstances(userId)
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/approval-instances/todo', rbacMiddleware('hr:approvalInstance:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId
    if (!userId) {
      fail(res, '用户信息不存在')
      return
    }
    const list = await hrService.getApprovalInstancesTodo(userId)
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

router.get('/leave-requests', rbacMiddleware('hr:leave:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await hrService.getLeaveRequestList()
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
