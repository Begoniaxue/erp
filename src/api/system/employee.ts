import { get, post, put, del, upload, download } from '@/utils/request'
import type {
  PageResponse,
  EmployeeItem,
  EmployeeCreateRequest,
  EmployeeUpdateRequest,
  EmployeeAttachment
} from '@shared/types'

export function list(params?: Record<string, any>): Promise<PageResponse<EmployeeItem>> {
  return get<PageResponse<EmployeeItem>>('/system/employee/list', params)
}

export function getById(id: number): Promise<EmployeeItem> {
  return get<EmployeeItem>(`/system/employee/${id}`)
}

function createFormData(data: EmployeeCreateRequest | EmployeeUpdateRequest, files?: File[]): FormData {
  const formData = new FormData()
  Object.entries(data).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      formData.append(key, String(value))
    }
  })
  if (files) {
    files.forEach((file) => {
      formData.append('files', file)
    })
  }
  return formData
}

export function create(
  data: EmployeeCreateRequest,
  files?: File[]
): Promise<EmployeeItem> {
  const formData = createFormData(data, files)
  return post<EmployeeItem>('/system/employee', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

export function update(
  id: number,
  data: EmployeeUpdateRequest,
  files?: File[]
): Promise<EmployeeItem> {
  const formData = createFormData(data, files)
  return put<EmployeeItem>(`/system/employee/${id}`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

export function remove(id: number): Promise<void> {
  return del<void>(`/system/employee/${id}`)
}

export function importData(file: File): Promise<{ success: number; fail: number; msg: string }> {
  return upload<{ success: number; fail: number; msg: string }>(
    '/system/employee/import',
    file
  )
}

export function exportData(params?: Record<string, any>): void {
  download('/system/employee/export', params, `员工数据_${Date.now()}.xlsx`)
}

export function uploadAttachment(
  employeeId: number,
  file: File
): Promise<EmployeeAttachment> {
  const formData = new FormData()
  formData.append('employeeId', String(employeeId))
  formData.append('file', file)
  return post<EmployeeAttachment>('/system/employee/attachment', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

export function deleteAttachment(attachmentId: number): Promise<void> {
  return del<void>(`/system/employee/attachment/${attachmentId}`)
}

export function getAttachments(employeeId: number): Promise<EmployeeAttachment[]> {
  return get<EmployeeAttachment[]>(`/system/employee/${employeeId}/attachments`)
}
