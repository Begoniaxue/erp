import { get, post, put, del } from '@/utils/request'
import type {
  PageResponse,
  RoleItem,
  RoleCreateRequest,
  RoleUpdateRequest
} from '@shared/types'

export function list(params?: Record<string, any>): Promise<PageResponse<RoleItem>> {
  return get<PageResponse<RoleItem>>('/system/role/list', params)
}

export function getById(id: number): Promise<RoleItem> {
  return get<RoleItem>(`/system/role/${id}`)
}

export function create(data: RoleCreateRequest): Promise<RoleItem> {
  return post<RoleItem>('/system/role', data)
}

export function update(id: number, data: RoleUpdateRequest): Promise<RoleItem> {
  return put<RoleItem>(`/system/role/${id}`, data)
}

export function remove(id: number): Promise<void> {
  return del<void>(`/system/role/${id}`)
}

export function listAll(): Promise<RoleItem[]> {
  return get<RoleItem[]>('/system/role/listAll')
}

export function getMenuIdsByRoleId(roleId: number): Promise<number[]> {
  return get<number[]>(`/system/role/${roleId}/menuIds`)
}
