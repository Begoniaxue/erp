import * as hrRepo from '../repository/hrRepo.js'
import { getCurrentISOString } from '../utils/date.js'

export async function getPositionList(params?: any) {
  return hrRepo.findAllPositions(params)
}

export async function getPositionById(id: number) {
  return hrRepo.findPositionById(id)
}

export async function createPosition(data: any) {
  const existing = await hrRepo.findPositionByCode(data.position_code)
  if (existing) {
    throw new Error('岗位编码已存在')
  }
  return hrRepo.createPosition({
    ...data,
    status: data.status ?? 1,
    sort: data.sort ?? 0,
  })
}

export async function updatePosition(id: number, data: any) {
  return hrRepo.updatePosition(id, data)
}

export async function deletePosition(id: number) {
  return hrRepo.softDeletePosition(id)
}

export async function getPositionLevelList(params?: any) {
  return hrRepo.findAllPositionLevels(params)
}

export async function getPositionLevelById(id: number) {
  return hrRepo.findPositionLevelById(id)
}

export async function createPositionLevel(data: any) {
  return hrRepo.createPositionLevel({
    ...data,
    status: data.status ?? 1,
    level_order: data.level_order ?? 0,
  })
}

export async function updatePositionLevel(id: number, data: any) {
  return hrRepo.updatePositionLevel(id, data)
}

export async function deletePositionLevel(id: number) {
  return hrRepo.softDeletePositionLevel(id)
}

export async function getEmployeeDetailList(params?: any) {
  return hrRepo.findAllEmployeeDetails(params)
}

export async function getEmployeeDetailByEmpId(empId: number) {
  return hrRepo.findEmployeeDetailByEmpId(empId)
}

export async function createEmployeeDetail(data: any) {
  const empId = data.emp_id || data.employee_id
  if (empId) {
    const existing = await hrRepo.findEmployeeDetailByEmpId(empId)
    if (existing && existing.detail_id) {
      throw new Error('该员工档案已存在，请直接编辑')
    }
  }
  return hrRepo.createEmployeeDetail(data)
}

export async function updateEmployeeDetail(id: number, data: any) {
  let detailId = id
  let detail = await hrRepo.findEmployeeDetailById(id)
  if (!detail) {
    const employeeDetail = await hrRepo.findEmployeeDetailByEmpId(id)
    if (employeeDetail && employeeDetail.detail_id) {
      detailId = employeeDetail.detail_id
      detail = await hrRepo.findEmployeeDetailById(detailId)
    }
  }
  
  if (detail) {
    return hrRepo.updateEmployeeDetail(detailId, data)
  }
  
  return hrRepo.createEmployeeDetail({ ...data, emp_id: id })
}

export async function deleteEmployeeDetail(id: number) {
  return hrRepo.softDeleteEmployeeDetail(id)
}

export async function deleteEmployeeProfileByEmpId(empId: number) {
  return hrRepo.softDeleteEmployeeProfileByEmpId(empId)
}

export async function getContractList(params?: any) {
  return hrRepo.findAllContracts(params)
}

export async function getContractById(id: number) {
  return hrRepo.findContractById(id)
}

export async function getContractsByEmpId(empId: number) {
  return hrRepo.findContractsByEmpId(empId)
}

export async function getExpiringContracts(days: number) {
  return hrRepo.findExpiringContracts(days || 30)
}

export async function createContract(data: any) {
  return hrRepo.createContract({
    ...data,
    status: data.status ?? 1,
  })
}

export async function updateContract(id: number, data: any) {
  return hrRepo.updateContract(id, data)
}

export async function deleteContract(id: number) {
  return hrRepo.softDeleteContract(id)
}

export async function getAttendanceInterfaceList(params?: any) {
  return hrRepo.findAllAttendanceInterfaces(params)
}

export async function getAttendanceInterfaceById(id: number) {
  return hrRepo.findAttendanceInterfaceById(id)
}

export async function createAttendanceInterface(data: any) {
  return hrRepo.createAttendanceInterface({
    ...data,
    status: data.status ?? 1,
  })
}

export async function updateAttendanceInterface(id: number, data: any) {
  return hrRepo.updateAttendanceInterface(id, data)
}

export async function deleteAttendanceInterface(id: number) {
  return hrRepo.softDeleteAttendanceInterface(id)
}

export async function testAttendanceConnection(id: number) {
  return hrRepo.testAttendanceConnection(id)
}

export async function getApprovalFlowList(params?: any) {
  return hrRepo.findAllApprovalFlows(params)
}

export async function getApprovalFlowById(id: number) {
  return hrRepo.findApprovalFlowById(id)
}

export async function createApprovalFlow(data: any, nodes: any[]) {
  const existing = await hrRepo.findApprovalFlowByCode(data.flow_code)
  if (existing) {
    throw new Error('流程编码已存在')
  }
  return hrRepo.createApprovalFlow(
    {
      ...data,
      status: data.status ?? 1,
    },
    nodes || []
  )
}

export async function updateApprovalFlow(id: number, data: any) {
  return hrRepo.updateApprovalFlow(id, data)
}

export async function deleteApprovalFlow(id: number) {
  return hrRepo.softDeleteApprovalFlow(id)
}

export async function getApprovalNodesByFlowId(flowId: number) {
  return hrRepo.findApprovalNodesByFlowId(flowId)
}

export async function createApprovalNode(data: any) {
  return hrRepo.createApprovalNode(data)
}

export async function updateApprovalNode(id: number, data: any) {
  return hrRepo.updateApprovalNode(id, data)
}

export async function deleteApprovalNode(id: number) {
  return hrRepo.softDeleteApprovalNode(id)
}

export async function getMyApprovalInstances(applicantId: number, params?: any) {
  return hrRepo.findMyApprovalInstances(applicantId, params)
}

export async function getApprovalInstancesTodo(approverId: number, params?: any) {
  return hrRepo.findApprovalInstancesTodo(approverId, params)
}

export async function getApprovalInstancesDone(approverId: number, params?: any) {
  return hrRepo.findApprovalInstancesDone(approverId, params)
}

export async function getApprovalInstanceList(params?: any) {
  return hrRepo.findAllApprovalInstances(params)
}

export async function getApprovalInstanceById(id: number) {
  return hrRepo.findApprovalInstanceById(id)
}

export async function getApprovalRecordList(instanceId: number) {
  return hrRepo.findApprovalRecordsByInstanceId(instanceId)
}

export async function startApprovalInstance(data: any) {
  const flow = await hrRepo.findApprovalFlowById(data.flow_id)
  if (!flow) {
    throw new Error('审批流程不存在')
  }
  const nodes = flow.nodes || []
  if (nodes.length === 0) {
    throw new Error('审批流程未配置节点')
  }
  const firstNode = nodes[0]
  return hrRepo.createApprovalInstance({
    ...data,
    flow_name: flow.flow_name,
    current_node_id: firstNode.id,
    current_node_name: firstNode.node_name,
    status: 1,
  })
}

export async function approveInstance(instanceId: number, approverId: number, approverName: string, comment: string) {
  const instance = await hrRepo.findApprovalInstanceById(instanceId)
  if (!instance) {
    throw new Error('审批实例不存在')
  }
  if (instance.status !== 1 && instance.status !== 2) {
    throw new Error('当前审批状态不可操作')
  }

  await hrRepo.createApprovalRecord({
    instance_id: instanceId,
    node_id: instance.current_node_id,
    node_name: instance.current_node_name,
    approver_id: approverId,
    approver_name: approverName,
    action: 'approve',
    comment: comment || '',
  })

  const flow = await hrRepo.findApprovalFlowById(instance.flow_id)
  const nodes = flow?.nodes || []
  const currentIndex = nodes.findIndex((n: any) => n.id === instance.current_node_id)

  if (currentIndex === nodes.length - 1) {
    await hrRepo.updateApprovalInstance(instanceId, {
      status: 3,
      completed_at: getCurrentISOString(),
    })
  } else {
    const nextNode = nodes[currentIndex + 1]
    await hrRepo.updateApprovalInstance(instanceId, {
      status: 2,
      current_node_id: nextNode.id,
      current_node_name: nextNode.node_name,
    })
  }
  return true
}

export async function rejectInstance(instanceId: number, approverId: number, approverName: string, comment: string) {
  const instance = await hrRepo.findApprovalInstanceById(instanceId)
  if (!instance) {
    throw new Error('审批实例不存在')
  }
  if (instance.status !== 1 && instance.status !== 2) {
    throw new Error('当前审批状态不可操作')
  }

  await hrRepo.createApprovalRecord({
    instance_id: instanceId,
    node_id: instance.current_node_id,
    node_name: instance.current_node_name,
    approver_id: approverId,
    approver_name: approverName,
    action: 'reject',
    comment: comment || '',
  })

  await hrRepo.updateApprovalInstance(instanceId, {
    status: 4,
    completed_at: new Date().toISOString(),
  })
  return true
}

export async function deleteApprovalInstance(id: number) {
  return hrRepo.softDeleteApprovalInstance(id)
}

export async function getLeaveRequestList(params?: any) {
  return hrRepo.findAllLeaveRequests(params)
}

export async function getLeaveRequestById(id: number) {
  return hrRepo.findLeaveRequestById(id)
}

export async function getLeaveRequestsByEmpId(empId: number) {
  return hrRepo.findLeaveRequestsByEmpId(empId)
}

export async function createLeaveRequest(data: any) {
  return hrRepo.createLeaveRequest({
    ...data,
    status: data.status ?? 0,
  })
}

export async function updateLeaveRequest(id: number, data: any) {
  return hrRepo.updateLeaveRequest(id, data)
}

export async function deleteLeaveRequest(id: number) {
  return hrRepo.softDeleteLeaveRequest(id)
}

export async function cancelLeaveRequest(id: number) {
  return hrRepo.cancelLeaveRequest(id)
}

export async function submitLeaveRequestForApproval(leaveId: number, applicantId: number, applicantName: string, deptId: number) {
  const leave = await hrRepo.findLeaveRequestById(leaveId)
  if (!leave) {
    throw new Error('请假申请不存在')
  }
  if (leave.status !== 0) {
    throw new Error('当前状态不可提交审批')
  }

  const flow = await hrRepo.findApprovalFlowByCode('LEAVE_REQUEST')
  if (!flow) {
    throw new Error('未找到请假审批流程')
  }
  const flowDetail = await hrRepo.findApprovalFlowById(flow.id)
  if (!flowDetail) {
    throw new Error('未找到请假审批流程详情')
  }
  const nodes = flowDetail.nodes || []
  if (nodes.length === 0) {
    throw new Error('审批流程未配置节点')
  }
  const firstNode = nodes[0]

  const instanceId = await hrRepo.createApprovalInstance({
    instance_no: `APV${Date.now()}`,
    flow_id: flowDetail.id,
    flow_name: flowDetail.flow_name,
    business_type: 'leave_request',
    business_id: leaveId,
    title: `${leave.leave_type}请假申请-${applicantName}`,
    applicant_id: applicantId,
    applicant_name: applicantName,
    dept_id: deptId,
    current_node_id: firstNode.id,
    current_node_name: firstNode.node_name,
    status: 1,
    submitted_at: getCurrentISOString(),
  })

  await hrRepo.updateLeaveRequest(leaveId, {
    status: 1,
    approval_instance_id: instanceId,
  })

  return instanceId
}
