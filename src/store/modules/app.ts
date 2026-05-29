import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export type DeviceType = 'desktop' | 'tablet' | 'mobile'
export type ThemeType = 'light' | 'dark'
export type LanguageType = 'zh-CN' | 'en-US'

interface AppState {
  sidebarCollapsed: boolean
  theme: ThemeType
  language: LanguageType
  device: DeviceType
  loading: boolean
  fullscreen: boolean
  showTabs: boolean
  showFooter: boolean
}

export const useAppStore = defineStore(
  'app',
  () => {
    const sidebarCollapsed = ref<boolean>(false)
    const theme = ref<ThemeType>('light')
    const language = ref<LanguageType>('zh-CN')
    const device = ref<DeviceType>('desktop')
    const loading = ref<boolean>(false)
    const fullscreen = ref<boolean>(false)
    const showTabs = ref<boolean>(true)
    const showFooter = ref<boolean>(true)

    const isDark = computed(() => theme.value === 'dark')
    const isMobile = computed(() => device.value === 'mobile')
    const sidebarWidth = computed(() => (sidebarCollapsed.value ? '64px' : '220px'))

    function toggleSidebar(): void {
      sidebarCollapsed.value = !sidebarCollapsed.value
    }

    function setSidebarCollapsed(collapsed: boolean): void {
      sidebarCollapsed.value = collapsed
    }

    function toggleTheme(): void {
      theme.value = theme.value === 'light' ? 'dark' : 'light'
      updateDocumentTheme()
    }

    function setTheme(newTheme: ThemeType): void {
      theme.value = newTheme
      updateDocumentTheme()
    }

    function updateDocumentTheme(): void {
      if (theme.value === 'dark') {
        document.documentElement.classList.add('dark')
      } else {
        document.documentElement.classList.remove('dark')
      }
    }

    function toggleLanguage(): void {
      language.value = language.value === 'zh-CN' ? 'en-US' : 'zh-CN'
    }

    function setLanguage(lang: LanguageType): void {
      language.value = lang
    }

    function setDevice(newDevice: DeviceType): void {
      device.value = newDevice
    }

    function detectDevice(): void {
      const width = window.innerWidth
      if (width < 768) {
        device.value = 'mobile'
        sidebarCollapsed.value = true
      } else if (width < 992) {
        device.value = 'tablet'
      } else {
        device.value = 'desktop'
      }
    }

    function setLoading(isLoading: boolean): void {
      loading.value = isLoading
    }

    function toggleFullscreen(): void {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch((err) => {
          console.error('Fullscreen error:', err)
        })
        fullscreen.value = true
      } else {
        document.exitFullscreen()
        fullscreen.value = false
      }
    }

    function toggleTabs(): void {
      showTabs.value = !showTabs.value
    }

    function toggleFooter(): void {
      showFooter.value = !showFooter.value
    }

    function resetAppState(): void {
      sidebarCollapsed.value = false
      theme.value = 'light'
      language.value = 'zh-CN'
      loading.value = false
      fullscreen.value = false
      showTabs.value = true
      showFooter.value = true
      updateDocumentTheme()
    }

    return {
      sidebarCollapsed,
      theme,
      language,
      device,
      loading,
      fullscreen,
      showTabs,
      showFooter,
      isDark,
      isMobile,
      sidebarWidth,
      toggleSidebar,
      setSidebarCollapsed,
      toggleTheme,
      setTheme,
      updateDocumentTheme,
      toggleLanguage,
      setLanguage,
      setDevice,
      detectDevice,
      setLoading,
      toggleFullscreen,
      toggleTabs,
      toggleFooter,
      resetAppState
    }
  },
  {
    persist: {
      key: 'app',
      storage: localStorage,
      paths: ['sidebarCollapsed', 'theme', 'language', 'showTabs', 'showFooter']
    }
  }
)
