import { Router, type Request, type Response } from 'express'
import * as menuService from '../service/menuService.js'
import { success, fail } from '../utils/response.js'
import { authMiddleware } from '../middleware/auth.js'
import { rbacMiddleware } from '../middleware/rbac.js'

const router = Router()

router.use(authMiddleware)

router.get('/', rbacMiddleware('system:menu:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const tree = await menuService.getMenuTree()
    success(res, tree)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/:id', rbacMiddleware('system:menu:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const menu = await menuService.getMenuById(id)
    success(res, menu)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/', rbacMiddleware('system:menu:add'), async (req: Request, res: Response): Promise<void> => {
  try {
    const { parent_id, menu_name, path, component, icon, permission, menu_type, sort, visible } = req.body
    if (!menu_name || !menu_type) {
      fail(res, '菜单名称和类型不能为空')
      return
    }
    const id = await menuService.createMenu({ parent_id: parent_id || 0, menu_name, path, component, icon, permission, menu_type, sort: sort || 0, visible: visible ?? 1 })
    success(res, { id })
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/:id', rbacMiddleware('system:menu:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const { parent_id, menu_name, path, component, icon, permission, menu_type, sort, visible, status } = req.body
    await menuService.updateMenu(id, { parent_id: parent_id || 0, menu_name, path, component, icon, permission, menu_type, sort: sort || 0, visible: visible ?? 1, status: status ?? 1 })
    success(res, null, '更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.delete('/:id', rbacMiddleware('system:menu:delete'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await menuService.deleteMenu(id)
    success(res, null, '删除成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

export default router
