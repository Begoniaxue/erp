import { get, post, put, del } from '@/utils/request'
import type { MenuItem, MenuTreeItem } from '@shared/types'

export function list(params?: Record<string, any>): Promise<MenuTreeItem[]> {
  return get<MenuTreeItem[]>('/system/menu/list', params)
}

export function getById(id: number): Promise<MenuItem> {
  return get<MenuItem>(`/system/menu/${id}`)
}

export function create(data: MenuItem): Promise<MenuItem> {
  return post<MenuItem>('/system/menu', data)
}

export function update(id: number, data: MenuItem): Promise<MenuItem> {
  return put<MenuItem>(`/system/menu/${id}`, data)
}

export function remove(id: number): Promise<void> {
  return del<void>(`/system/menu/${id}`)
}
