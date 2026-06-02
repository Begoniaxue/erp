import { Router, type Request, type Response } from 'express'
import * as roleService from '../service/roleService.js'
import { success, fail } from '../utils/response.js'
import { authMiddleware } from '../middleware/auth.js'
import { rbacMiddleware } from '../middleware/rbac.js'

const router = Router()

router.use(authMiddleware)

router.get('/', rbacMiddleware('system:role:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await roleService.getRoleList()
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/:id', rbacMiddleware('system:role:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const role = await roleService.getRoleById(id)
    success(res, role)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/', rbacMiddleware('system:role:add'), async (req: Request, res: Response): Promise<void> => {
  try {
    const { role_name, role_key, sort } = req.body
    if (!role_name || !role_key) {
      fail(res, '角色名称和标识不能为空')
      return
    }
    const id = await roleService.createRole(role_name, role_key, sort || 0)
    success(res, { id })
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/:id', rbacMiddleware('system:role:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const { role_name, role_key, sort, status } = req.body
    await roleService.updateRole(id, role_name, role_key, sort || 0, status ?? 1)
    success(res, null, '更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.delete('/:id', rbacMiddleware('system:role:delete'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await roleService.deleteRole(id)
    success(res, null, '删除成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/:id/menus', rbacMiddleware('system:role:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const { menuIds } = req.body
    await roleService.assignRoleMenus(id, menuIds || [])
    success(res, null, '权限分配成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

export default router
