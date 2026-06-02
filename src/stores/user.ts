import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export interface UserInfo {
  id: number | string
  username: string
  nickname?: string
  avatar?: string
  roles: string[]
}

export interface LoginParams {
  username: string
  password: string
  remember?: boolean
  captcha?: string
}

const TOKEN_KEY = 'ERP_TOKEN'
const USER_INFO_KEY = 'ERP_USER_INFO'
const REMEMBER_KEY = 'ERP_REMEMBER'

export const useUserStore = defineStore('user', () => {
  const token = ref<string>(localStorage.getItem(TOKEN_KEY) || '')
  const userInfo = ref<UserInfo | null>(null)
  const remember = ref<boolean>(localStorage.getItem(REMEMBER_KEY) === 'true')

  const isLoggedIn = computed(() => !!token.value)

  const roles = computed(() => userInfo.value?.roles || [])

  function setToken(val: string): void {
    token.value = val
    if (remember.value) {
      localStorage.setItem(TOKEN_KEY, val)
    }
  }

  function setUserInfo(val: UserInfo | null): void {
    userInfo.value = val
    if (val && remember.value) {
      localStorage.setItem(USER_INFO_KEY, JSON.stringify(val))
    }
  }

  function setRemember(val: boolean): void {
    remember.value = val
    localStorage.setItem(REMEMBER_KEY, String(val))
    if (!val) {
      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem(USER_INFO_KEY)
    }
  }

  function loadStoredUser(): void {
    if (remember.value) {
      const stored = localStorage.getItem(USER_INFO_KEY)
      if (stored) {
        try {
          userInfo.value = JSON.parse(stored)
        } catch {
          userInfo.value = null
        }
      }
    }
  }

  async function login(params: LoginParams): Promise<void> {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params)
    })
    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.message || '登录失败')
    }
    const data = await response.json()
    setToken(data.token)
    setUserInfo(data.user)
    if (params.remember !== undefined) {
      setRemember(params.remember)
    }
  }

  async function fetchUserInfo(): Promise<void> {
    const response = await fetch('/api/auth/info', {
      headers: {
        'Authorization': `Bearer ${token.value}`
      }
    })
    if (!response.ok) {
      throw new Error('获取用户信息失败')
    }
    const data = await response.json()
    setUserInfo(data)
  }

  async function logout(): Promise<void> {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token.value}`
        }
      })
    } finally {
      token.value = ''
      userInfo.value = null
      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem(USER_INFO_KEY)
    }
  }

  function reset(): void {
    token.value = ''
    userInfo.value = null
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_INFO_KEY)
  }

  loadStoredUser()

  return {
    token,
    userInfo,
    remember,
    isLoggedIn,
    roles,
    setToken,
    setUserInfo,
    setRemember,
    login,
    fetchUserInfo,
    logout,
    reset
  }
})
