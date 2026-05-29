import { get, post, del, download } from '@/utils/request'
import type { PageResponse, OperationLogItem, LoginLogItem } from '@shared/types'

export function operationLogList(
  params?: Record<string, any>
): Promise<PageResponse<OperationLogItem>> {
  return get<PageResponse<OperationLogItem>>('/monitor/log/operation/list', params)
}

export function loginLogList(
  params?: Record<string, any>
): Promise<PageResponse<LoginLogItem>> {
  return get<PageResponse<LoginLogItem>>('/monitor/log/login/list', params)
}

export function deleteOperationLog(ids: number[]): Promise<void> {
  return del<void>('/monitor/log/operation', { ids })
}

export function deleteLoginLog(ids: number[]): Promise<void> {
  return del<void>('/monitor/log/login', { ids })
}

export function cleanOperationLog(): Promise<void> {
  return post<void>('/monitor/log/operation/clean')
}

export function cleanLoginLog(): Promise<void> {
  return post<void>('/monitor/log/login/clean')
}

export function exportOperationLog(params?: Record<string, any>): void {
  download('/monitor/log/operation/export', params, `操作日志_${Date.now()}.xlsx`)
}

export function exportLoginLog(params?: Record<string, any>): void {
  download('/monitor/log/login/export', params, `登录日志_${Date.now()}.xlsx`)
}
