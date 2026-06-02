import request from '@/utils/request'

export function login(data: { username: string; password: string; captchaId: string; captchaCode: string }) {
  return request.post('/api/auth/login', data)
}

export function getCaptcha() {
  return request.get('/api/auth/captcha')
}

export function getUserInfo() {
  return request.get('/api/auth/userinfo')
}

export function getUserMenus() {
  return request.get('/api/auth/menus')
}

export function logout() {
  return request.post('/api/auth/logout')
}

export function resetPassword(data: { username: string; newPassword: string }) {
  return request.post('/api/auth/reset-password', data)
}
