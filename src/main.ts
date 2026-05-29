import { createApp, type App as VueApp } from 'vue'
import 'element-plus/dist/index.css'
import 'element-plus/theme-chalk/dark/css-vars.css'
import ElementPlus from 'element-plus'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import type { ElMessageBoxOptions, MessageOptions, NotificationOptions } from 'element-plus'
import App from './App.vue'
import router from './router'
import pinia from './store'
import { setupDirectives } from './directives'
import { hasPermission, hasAnyPermission, hasRole, hasAnyRole } from './utils/permission'
import './styles/index.scss'

const app: VueApp = createApp(App)

for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}

setupDirectives(app)

app.config.globalProperties.$hasPermission = hasPermission
app.config.globalProperties.$hasAnyPermission = hasAnyPermission
app.config.globalProperties.$hasRole = hasRole
app.config.globalProperties.$hasAnyRole = hasAnyRole

declare module 'vue' {
  interface ComponentCustomProperties {
    $hasPermission: typeof hasPermission
    $hasAnyPermission: typeof hasAnyPermission
    $hasRole: typeof hasRole
    $hasAnyRole: typeof hasAnyRole
    $message: (options: MessageOptions | string) => ReturnType<typeof import('element-plus')['ElMessage']>
    $notify: (options: NotificationOptions | string) => ReturnType<typeof import('element-plus')['ElNotification']>
    $msgbox: (options: ElMessageBoxOptions) => ReturnType<typeof import('element-plus')['ElMessageBox']>
    $alert: typeof import('element-plus')['ElMessageBox']['alert']
    $confirm: typeof import('element-plus')['ElMessageBox']['confirm']
    $prompt: typeof import('element-plus')['ElMessageBox']['prompt']
  }
}

app.use(pinia)
app.use(router)
app.use(ElementPlus, {
  locale: zhCn,
  size: 'default',
  zIndex: 3000
})

app.mount('#app')

export default app
