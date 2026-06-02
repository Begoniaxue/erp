import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { RouteLocationNormalized } from 'vue-router'

export interface ThemeConfig {
  primaryColor: string
  mode: 'light' | 'dark'
}

export interface TagView {
  path: string
  name?: string | symbol | null
  title: string
  fullPath: string
  meta?: Record<string, any>
  affix?: boolean
}

const SIDEBAR_KEY = 'ERP_SIDEBAR_COLLAPSED'
const THEME_KEY = 'ERP_THEME'
const TAGS_KEY = 'ERP_TAGS'

export const useAppStore = defineStore('app', () => {
  const sidebarCollapsed = ref<boolean>(localStorage.getItem(SIDEBAR_KEY) === 'true')
  const theme = ref<ThemeConfig>(() => {
    const stored = localStorage.getItem(THEME_KEY)
    if (stored) {
      try {
        return JSON.parse(stored)
      } catch {
        // fall through
      }
    }
    return {
      primaryColor: '#409EFF',
      mode: 'light' as const
    }
  })
  const tagViews = ref<TagView[]>(() => {
    const stored = localStorage.getItem(TAGS_KEY)
    if (stored) {
      try {
        return JSON.parse(stored)
      } catch {
        // fall through
      }
    }
    return []
  })

  const sidebarWidth = computed(() => sidebarCollapsed.value ? '64px' : '210px')

  function toggleSidebar(): void {
    sidebarCollapsed.value = !sidebarCollapsed.value
    localStorage.setItem(SIDEBAR_KEY, String(sidebarCollapsed.value))
  }

  function setSidebarCollapsed(val: boolean): void {
    sidebarCollapsed.value = val
    localStorage.setItem(SIDEBAR_KEY, String(val))
  }

  function setTheme(config: Partial<ThemeConfig>): void {
    theme.value = { ...theme.value, ...config }
    localStorage.setItem(THEME_KEY, JSON.stringify(theme.value))
  }

  function toggleThemeMode(): void {
    theme.value.mode = theme.value.mode === 'light' ? 'dark' : 'light'
    localStorage.setItem(THEME_KEY, JSON.stringify(theme.value))
  }

  function addTagView(route: RouteLocationNormalized): TagView {
    const exists = tagViews.value.some(v => v.path === route.path)
    if (!exists) {
      const tag: TagView = {
        path: route.path,
        name: route.name,
        title: route.meta?.title as string || route.name?.toString() || '',
        fullPath: route.fullPath,
        meta: route.meta,
        affix: route.meta?.affix as boolean || false
      }
      tagViews.value.push(tag)
      saveTagViews()
      return tag
    }
    return tagViews.value.find(v => v.path === route.path)!
  }

  function removeTagView(path: string): TagView | null {
    const index = tagViews.value.findIndex(v => v.path === path)
    if (index > -1) {
      const removed = tagViews.value.splice(index, 1)[0]
      saveTagViews()
      return removed
    }
    return null
  }

  function removeOtherTagViews(path: string): void {
    tagViews.value = tagViews.value.filter(v => v.path === path || v.affix)
    saveTagViews()
  }

  function removeAllTagViews(): void {
    tagViews.value = tagViews.value.filter(v => v.affix)
    saveTagViews()
  }

  function saveTagViews(): void {
    localStorage.setItem(TAGS_KEY, JSON.stringify(tagViews.value))
  }

  function resetApp(): void {
    sidebarCollapsed.value = false
    theme.value = {
      primaryColor: '#409EFF',
      mode: 'light'
    }
    tagViews.value = []
    localStorage.removeItem(SIDEBAR_KEY)
    localStorage.removeItem(THEME_KEY)
    localStorage.removeItem(TAGS_KEY)
  }

  return {
    sidebarCollapsed,
    theme,
    tagViews,
    sidebarWidth,
    toggleSidebar,
    setSidebarCollapsed,
    setTheme,
    toggleThemeMode,
    addTagView,
    removeTagView,
    removeOtherTagViews,
    removeAllTagViews,
    resetApp
  }
})
