import { useUserStore } from '@/store'

export function hasPermission(permission: string): boolean {
  if (!permission) return true

  const userStore = useUserStore()
  return userStore.hasPermission(permission)
}

export function hasAnyPermission(permissions: string[]): boolean {
  if (!permissions || permissions.length === 0) return true

  const userStore = useUserStore()
  return userStore.hasAnyPermission(permissions)
}

export function hasAllPermissions(permissions: string[]): boolean {
  if (!permissions || permissions.length === 0) return true

  const userStore = useUserStore()
  return permissions.every((p) => userStore.hasPermission(p))
}

export function hasRole(role: string): boolean {
  if (!role) return true

  const userStore = useUserStore()
  return userStore.hasRole(role)
}

export function hasAnyRole(roles: string[]): boolean {
  if (!roles || roles.length === 0) return true

  const userStore = useUserStore()
  return userStore.hasAnyRole(roles)
}

export function hasAllRoles(roles: string[]): boolean {
  if (!roles || roles.length === 0) return true

  const userStore = useUserStore()
  return roles.every((r) => userStore.hasRole(r))
}

export function checkPermission(value: string | string[] | undefined): boolean {
  if (!value) return true

  if (typeof value === 'string') {
    return hasPermission(value)
  }

  if (Array.isArray(value)) {
    return hasAnyPermission(value)
  }

  return true
}

export function checkRole(value: string | string[] | undefined): boolean {
  if (!value) return true

  if (typeof value === 'string') {
    return hasRole(value)
  }

  if (Array.isArray(value)) {
    return hasAnyRole(value)
  }

  return true
}
