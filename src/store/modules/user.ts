import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { LoginRequest, LoginResponse, UserInfo, MenuTreeItem } from '@shared/types'
import { post, get } from '@/utils/request'

interface UserState {
  token: string
  userInfo: UserInfo | null
  permissions: string[]
  roles: string[]
  menus: MenuTreeItem[]
  asyncRoutesLoaded: boolean
}

export const useUserStore = defineStore(
  'user',
  () => {
    const token = ref<string>('')
    const userInfo = ref<UserInfo | null>(null)
    const permissions = ref<string[]>([])
    const roles = ref<string[]>([])
    const menus = ref<MenuTreeItem[]>([])
    const asyncRoutesLoaded = ref<boolean>(false)

    const isLoggedIn = computed(() => !!token.value)
    const username = computed(() => userInfo.value?.nickname || userInfo.value?.username || '')
    const avatar = computed(
      () =>
        userInfo.value?.avatar ||
        'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png'
    )

    async function login(params: LoginRequest): Promise<LoginResponse> {
      const response = await post<LoginResponse>('/auth/login', params)
      token.value = response.token
      return response
    }

    async function logout(): Promise<void> {
      try {
        await post('/auth/logout')
      } finally {
        clearUserState()
      }
    }

    async function getUserInfo(): Promise<UserInfo> {
      const info = await get<UserInfo>('/auth/userInfo')
      userInfo.value = info
      roles.value = info.roles || []
      permissions.value = info.permissions || []
      return info
    }

    async function getMenus(): Promise<MenuTreeItem[]> {
      const menuList = await get<MenuTreeItem[]>('/auth/menus')
      menus.value = menuList
      asyncRoutesLoaded.value = true
      return menuList
    }

    function setToken(newToken: string): void {
      token.value = newToken
    }

    function setAsyncRoutesLoaded(loaded: boolean): void {
      asyncRoutesLoaded.value = loaded
    }

    function clearUserState(): void {
      token.value = ''
      userInfo.value = null
      permissions.value = []
      roles.value = []
      menus.value = []
      asyncRoutesLoaded.value = false
    }

    function hasPermission(permission: string): boolean {
      if (!permission) return true
      if (roles.value.includes('admin')) return true
      return permissions.value.includes(permission)
    }

    function hasAnyPermission(permissionList: string[]): boolean {
      if (!permissionList || permissionList.length === 0) return true
      if (roles.value.includes('admin')) return true
      return permissionList.some((p) => permissions.value.includes(p))
    }

    function hasRole(role: string): boolean {
      if (!role) return true
      if (roles.value.includes('admin')) return true
      return roles.value.includes(role)
    }

    function hasAnyRole(roleList: string[]): boolean {
      if (!roleList || roleList.length === 0) return true
      if (roles.value.includes('admin')) return true
      return roleList.some((r) => roles.value.includes(r))
    }

    return {
      token,
      userInfo,
      permissions,
      roles,
      menus,
      asyncRoutesLoaded,
      isLoggedIn,
      username,
      avatar,
      login,
      logout,
      getUserInfo,
      getMenus,
      setToken,
      setAsyncRoutesLoaded,
      clearUserState,
      hasPermission,
      hasAnyPermission,
      hasRole,
      hasAnyRole
    }
  },
  {
    persist: {
      key: 'user',
      storage: localStorage,
      paths: ['token', 'userInfo', 'permissions', 'roles', 'menus']
    }
  }
)
