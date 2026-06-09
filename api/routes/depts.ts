import { Router, type Request, type Response } from 'express'
import * as deptService from '../service/deptService.js'
import { success, fail } from '../utils/response.js'
import { authMiddleware } from '../middleware/auth.js'
import { rbacMiddleware } from '../middleware/rbac.js'

const router = Router()

router.use(authMiddleware)

router.get('/', rbacMiddleware('system:dept:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const tree = await deptService.getDeptTree()
    success(res, tree)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/list', rbacMiddleware('system:dept:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await deptService.getDeptList()
    success(res, list)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/:id', rbacMiddleware('system:dept:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const dept = await deptService.getDeptById(id)
    success(res, dept)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/', rbacMiddleware('system:dept:add'), async (req: Request, res: Response): Promise<void> => {
  try {
    const { parent_id, dept_name, leader, sort } = req.body
    if (!dept_name) {
      fail(res, '部门名称不能为空')
      return
    }
    const id = await deptService.createDept({ parent_id: parent_id || 0, dept_name, leader, sort: sort || 0 })
    success(res, { id })
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/:id', rbacMiddleware('system:dept:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const { parent_id, dept_name, leader, sort, status } = req.body
    await deptService.updateDept(id, { parent_id: parent_id || 0, dept_name, leader, sort: sort || 0, status: status ?? 1 })
    success(res, null, '更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/:id/status', rbacMiddleware('system:dept:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const { status } = req.body
    await deptService.updateDeptStatus(id, status)
    success(res, null, '状态更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.delete('/:id', rbacMiddleware('system:dept:delete'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await deptService.deleteDept(id)
    success(res, null, '删除成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

export default router
