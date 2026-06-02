import * as logRepo from '../repository/logRepo.js'

export async function getOperationLogs(params: {
  page: number; pageSize: number; module?: string; startTime?: string; endTime?: string; keyword?: string
}) {
  return logRepo.findOperationLogs(params)
}

export async function getLoginLogs(params: {
  page: number; pageSize: number; username?: string; status?: number; startTime?: string; endTime?: string
}) {
  return logRepo.findLoginLogs(params)
}

export async function getDashboardStats() {
  const [empCount, deptCount, todayOps, todayLogins] = await Promise.all([
    logRepo.countTodayOperations().catch(() => 0),
    Promise.resolve(0),
    logRepo.countTodayOperations(),
    logRepo.countTodayLogins()
  ])

  const { countEmployees } = await import('../service/employeeService.js')
  const { countDepts } = await import('../service/deptService.js')

  const [employeeCount, deptCountVal] = await Promise.all([
    countEmployees(),
    countDepts()
  ])

  return {
    employeeCount,
    deptCount: deptCountVal,
    todayOperations: todayOps,
    todayLogins,
    onlineCount: 0
  }
}
