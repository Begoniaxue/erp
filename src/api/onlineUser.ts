import request from '@/utils/request'

export function getOnlineUsers() {
  return request.get('/api/online-users')
}

export function forceOffline(token: string) {
  return request.delete(`/api/online-users/${token}`)
}
