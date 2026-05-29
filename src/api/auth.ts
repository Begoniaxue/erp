import { get, post, put } from '@/utils/request'
import type {
  LoginRequest,
  LoginResponse,
  UserInfo,
  MenuTreeItem,
  OnlineUserItem
} from '@shared/types'

export function login(data: LoginRequest): Promise<LoginResponse> {
  return post<LoginResponse>('/auth/login', data)
}

export function logout(): Promise<void> {
  return post<void>('/auth/logout')
}

export function getCaptcha(): Promise<{ uuid: string; img: string }> {
  return get<{ uuid: string; img: string }>('/auth/captcha')
}

export function getUserInfo(): Promise<UserInfo> {
  return get<UserInfo>('/auth/userInfo')
}

export function getMenus(): Promise<MenuTreeItem[]> {
  return get<MenuTreeItem[]>('/auth/menus')
}

export function resetPassword(oldPassword: string, newPassword: string): Promise<void> {
  return put<void>('/auth/password', { oldPassword, newPassword })
}

export function heartbeat(): Promise<void> {
  return get<void>('/auth/heartbeat')
}

export function getOnlineUsers(): Promise<OnlineUserItem[]> {
  return get<OnlineUserItem[]>('/auth/online')
}

export function forceLogout(tokenId: string): Promise<void> {
  return post<void>('/auth/forceLogout', { tokenId })
}
