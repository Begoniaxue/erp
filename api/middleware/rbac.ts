import { type Request, type Response, type NextFunction } from 'express'
import { query } from '../db.js'
import { forbidden } from '../utils/response.js'

export function rbacMiddleware(requiredPermission: string) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    if (!req.user) {
      forbidden(res, '未授权')
      return
    }

    const { roles } = req.user

    if (roles.includes('super_admin')) {
      next()
      return
    }

    try {
      const placeholders = roles.map(() => '?').join(',')
      const menuRows: any[] = await query(
        `SELECT DISTINCT m.permission FROM sys_menu m
         INNER JOIN sys_role_menu rm ON m.id = rm.menu_id
         INNER JOIN sys_role r ON rm.role_id = r.id
         WHERE r.role_key IN (${placeholders}) AND r.status = 1 AND m.status = 1 AND m.is_deleted = 0`,
        roles
      )

      const permissions = menuRows.map((row: any) => row.permission).filter(Boolean)

      if (requiredPermission && !permissions.includes(requiredPermission)) {
        forbidden(res, '没有权限访问该资源')
        return
      }

      next()
    } catch (error) {
      forbidden(res, '权限校验失败')
    }
  }
}
