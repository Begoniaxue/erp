import { get, post, put, del } from '@/utils/request'
import type { DeptItem, DeptTreeItem } from '@shared/types'

export function list(params?: Record<string, any>): Promise<DeptTreeItem[]> {
  return get<DeptTreeItem[]>('/system/dept/list', params)
}

export function getById(id: number): Promise<DeptItem> {
  return get<DeptItem>(`/system/dept/${id}`)
}

export function create(data: DeptItem): Promise<DeptItem> {
  return post<DeptItem>('/system/dept', data)
}

export function update(id: number, data: DeptItem): Promise<DeptItem> {
  return put<DeptItem>(`/system/dept/${id}`, data)
}

export function remove(id: number): Promise<void> {
  return del<void>(`/system/dept/${id}`)
}

export function listAll(): Promise<DeptItem[]> {
  return get<DeptItem[]>('/system/dept/listAll')
}
