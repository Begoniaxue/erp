import { get, post, put, del } from '@/utils/request'
import type {
  PageResponse,
  UserItem,
  UserCreateRequest,
  UserUpdateRequest
} from '@shared/types'

export function list(params?: Record<string, any>): Promise<PageResponse<UserItem>> {
  return get<PageResponse<UserItem>>('/system/user/list', params)
}

export function getById(id: number): Promise<UserItem> {
  return get<UserItem>(`/system/user/${id}`)
}

export function create(data: UserCreateRequest): Promise<UserItem> {
  return post<UserItem>('/system/user', data)
}

export function update(id: number, data: UserUpdateRequest): Promise<UserItem> {
  return put<UserItem>(`/system/user/${id}`, data)
}

export function remove(id: number): Promise<void> {
  return del<void>(`/system/user/${id}`)
}

export function updateStatus(id: number, status: number): Promise<void> {
  return put<void>(`/system/user/${id}/status`, { status })
}

export function resetUserPassword(id: number, password: string): Promise<void> {
  return put<void>(`/system/user/${id}/password`, { password })
}

export function listAll(): Promise<UserItem[]> {
  return get<UserItem[]>('/system/user/listAll')
}
