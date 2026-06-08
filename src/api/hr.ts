import request from '@/utils/request'

export function getPositionList(params?: any) {
  return request({
    url: '/api/hr/positions',
    method: 'get',
    params
  })
}

export function getPositionById(id: number) {
  return request({
    url: `/api/hr/positions/${id}`,
    method: 'get'
  })
}

export function createPosition(data: any) {
  return request({
    url: '/api/hr/positions',
    method: 'post',
    data
  })
}

export function updatePosition(id: number, data: any) {
  return request({
    url: `/api/hr/positions/${id}`,
    method: 'put',
    data
  })
}

export function deletePosition(id: number) {
  return request({
    url: `/api/hr/positions/${id}`,
    method: 'delete'
  })
}

export function getPositionLevelList(params?: any) {
  return request({
    url: '/api/hr/position-levels',
    method: 'get',
    params
  })
}

export function getPositionLevelById(id: number) {
  return request({
    url: `/api/hr/position-levels/${id}`,
    method: 'get'
  })
}

export function createPositionLevel(data: any) {
  return request({
    url: '/api/hr/position-levels',
    method: 'post',
    data
  })
}

export function updatePositionLevel(id: number, data: any) {
  return request({
    url: `/api/hr/position-levels/${id}`,
    method: 'put',
    data
  })
}

export function deletePositionLevel(id: number) {
  return request({
    url: `/api/hr/position-levels/${id}`,
    method: 'delete'
  })
}

export function getEmployeeProfileList(params?: any) {
  return request({
    url: '/api/hr/employee-profiles',
    method: 'get',
    params
  })
}

export function getEmployeeProfileById(id: number) {
  return request({
    url: `/api/hr/employee-profiles/${id}`,
    method: 'get'
  })
}

export function createEmployeeProfile(data: any) {
  return request({
    url: '/api/hr/employee-profiles',
    method: 'post',
    data
  })
}

export function updateEmployeeProfile(id: number, data: any) {
  return request({
    url: `/api/hr/employee-profiles/${id}`,
    method: 'put',
    data
  })
}

export function deleteEmployeeProfile(id: number) {
  return request({
    url: `/api/hr/employee-profiles/${id}`,
    method: 'delete'
  })
}

export function getContractList(params?: any) {
  return request({
    url: '/api/hr/contracts',
    method: 'get',
    params
  })
}

export function getContractById(id: number) {
  return request({
    url: `/api/hr/contracts/${id}`,
    method: 'get'
  })
}

export function createContract(data: any) {
  return request({
    url: '/api/hr/contracts',
    method: 'post',
    data
  })
}

export function updateContract(id: number, data: any) {
  return request({
    url: `/api/hr/contracts/${id}`,
    method: 'put',
    data
  })
}

export function deleteContract(id: number) {
  return request({
    url: `/api/hr/contracts/${id}`,
    method: 'delete'
  })
}

export function getAttendanceConfigList(params?: any) {
  return request({
    url: '/api/hr/attendance-configs',
    method: 'get',
    params
  })
}

export function getAttendanceConfigById(id: number) {
  return request({
    url: `/api/hr/attendance-configs/${id}`,
    method: 'get'
  })
}

export function createAttendanceConfig(data: any) {
  return request({
    url: '/api/hr/attendance-configs',
    method: 'post',
    data
  })
}

export function updateAttendanceConfig(id: number, data: any) {
  return request({
    url: `/api/hr/attendance-configs/${id}`,
    method: 'put',
    data
  })
}

export function deleteAttendanceConfig(id: number) {
  return request({
    url: `/api/hr/attendance-configs/${id}`,
    method: 'delete'
  })
}

export function testAttendanceConnection(id: number) {
  return request({
    url: `/api/hr/attendance-configs/${id}/test`,
    method: 'post'
  })
}

export function getApprovalFlowList(params?: any) {
  return request({
    url: '/api/hr/approval-flows',
    method: 'get',
    params
  })
}

export function getApprovalFlowById(id: number) {
  return request({
    url: `/api/hr/approval-flows/${id}`,
    method: 'get'
  })
}

export function createApprovalFlow(data: any) {
  return request({
    url: '/api/hr/approval-flows',
    method: 'post',
    data
  })
}

export function updateApprovalFlow(id: number, data: any) {
  return request({
    url: `/api/hr/approval-flows/${id}`,
    method: 'put',
    data
  })
}

export function deleteApprovalFlow(id: number) {
  return request({
    url: `/api/hr/approval-flows/${id}`,
    method: 'delete'
  })
}

export function getApprovalFlowNodes(flowId: number) {
  return request({
    url: `/api/hr/approval-flows/${flowId}/nodes`,
    method: 'get'
  })
}

export function createApprovalFlowNode(flowId: number, data: any) {
  return request({
    url: `/api/hr/approval-flows/${flowId}/nodes`,
    method: 'post',
    data
  })
}

export function updateApprovalFlowNode(flowId: number, nodeId: number, data: any) {
  return request({
    url: `/api/hr/approval-flows/${flowId}/nodes/${nodeId}`,
    method: 'put',
    data
  })
}

export function deleteApprovalFlowNode(flowId: number, nodeId: number) {
  return request({
    url: `/api/hr/approval-flows/${flowId}/nodes/${nodeId}`,
    method: 'delete'
  })
}

export function getApprovalInstanceList(params?: any) {
  return request({
    url: '/api/hr/approval-instances',
    method: 'get',
    params
  })
}

export function getApprovalInstanceById(id: number) {
  return request({
    url: `/api/hr/approval-instances/${id}`,
    method: 'get'
  })
}

export function createApprovalInstance(data: any) {
  return request({
    url: '/api/hr/approval-instances',
    method: 'post',
    data
  })
}

export function getApprovalRecordList(instanceId: number) {
  return request({
    url: `/api/hr/approval-instances/${instanceId}/records`,
    method: 'get'
  })
}

export function approveInstance(id: number, data: any) {
  return request({
    url: `/api/hr/approval-instances/${id}/approve`,
    method: 'post',
    data
  })
}

export function rejectInstance(id: number, data: any) {
  return request({
    url: `/api/hr/approval-instances/${id}/reject`,
    method: 'post',
    data
  })
}

export function getLeaveRequestList(params?: any) {
  return request({
    url: '/api/hr/leave-requests',
    method: 'get',
    params
  })
}

export function getLeaveRequestById(id: number) {
  return request({
    url: `/api/hr/leave-requests/${id}`,
    method: 'get'
  })
}

export function createLeaveRequest(data: any) {
  return request({
    url: '/api/hr/leave-requests',
    method: 'post',
    data
  })
}

export function updateLeaveRequest(id: number, data: any) {
  return request({
    url: `/api/hr/leave-requests/${id}`,
    method: 'put',
    data
  })
}

export function deleteLeaveRequest(id: number) {
  return request({
    url: `/api/hr/leave-requests/${id}`,
    method: 'delete'
  })
}

export function cancelLeaveRequest(id: number) {
  return request({
    url: `/api/hr/leave-requests/${id}/cancel`,
    method: 'post'
  })
}

export function getMyApprovalTodoList(params?: any) {
  return request({
    url: '/api/hr/my-approval/todo',
    method: 'get',
    params
  })
}

export function getMyApprovalDoneList(params?: any) {
  return request({
    url: '/api/hr/my-approval/done',
    method: 'get',
    params
  })
}

export function getMyApprovalInitiatedList(params?: any) {
  return request({
    url: '/api/hr/my-approval/initiated',
    method: 'get',
    params
  })
}
