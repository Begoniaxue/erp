import type { Directive, DirectiveBinding } from 'vue'
import { useUserStore } from '@/store'

const hasPermission = (value: string | string[]): boolean => {
  const userStore = useUserStore()

  if (!value) return true

  if (typeof value === 'string') {
    return userStore.hasPermission(value)
  }

  if (Array.isArray(value) && value.length > 0) {
    return userStore.hasAnyPermission(value)
  }

  return true
}

const hasRole = (value: string | string[]): boolean => {
  const userStore = useUserStore()

  if (!value) return true

  if (typeof value === 'string') {
    return userStore.hasRole(value)
  }

  if (Array.isArray(value) && value.length > 0) {
    return userStore.hasAnyRole(value)
  }

  return true
}

const handleElement = (el: HTMLElement, binding: DirectiveBinding, checkFn: (value: any) => boolean): void => {
  const value = binding.value
  const hasAccess = checkFn(value)

  if (!hasAccess) {
    if (binding.modifiers.disable) {
      el.classList.add('is-disabled')
      el.setAttribute('disabled', 'true')
      el.style.pointerEvents = 'none'
      el.style.opacity = '0.6'
      el.style.cursor = 'not-allowed'
    } else {
      el.parentNode?.removeChild(el)
    }
  }
}

export const permissionDirective: Directive = {
  mounted(el: HTMLElement, binding: DirectiveBinding) {
    handleElement(el, binding, hasPermission)
  },
  updated(el: HTMLElement, binding: DirectiveBinding) {
    handleElement(el, binding, hasPermission)
  }
}

export const roleDirective: Directive = {
  mounted(el: HTMLElement, binding: DirectiveBinding) {
    handleElement(el, binding, hasRole)
  },
  updated(el: HTMLElement, binding: DirectiveBinding) {
    handleElement(el, binding, hasRole)
  }
}

export default permissionDirective
