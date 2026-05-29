import type { App } from 'vue'
import { permissionDirective, roleDirective } from './permission'

export function setupDirectives(app: App): void {
  app.directive('permission', permissionDirective)
  app.directive('role', roleDirective)
}

export { permissionDirective, roleDirective }

export default {
  install(app: App) {
    setupDirectives(app)
  }
}
