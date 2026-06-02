import { Router, type Request, type Response } from 'express'
import * as logService from '../service/logService.js'
import { success, fail } from '../utils/response.js'
import { authMiddleware } from '../middleware/auth.js'
import { rbacMiddleware } from '../middleware/rbac.js'

const router = Router()

router.use(authMiddleware)

router.get('/operation', rbacMiddleware('log:operation:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const page = Number(req.query.page) || 1
    const pageSize = Number(req.query.pageSize) || 10
    const module = req.query.module as string | undefined
    const startTime = req.query.startTime as string | undefined
    const endTime = req.query.endTime as string | undefined
    const keyword = req.query.keyword as string | undefined
    const result = await logService.getOperationLogs({ page, pageSize, module, startTime, endTime, keyword })
    success(res, result)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/login', rbacMiddleware('log:login:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const page = Number(req.query.page) || 1
    const pageSize = Number(req.query.pageSize) || 10
    const username = req.query.username as string | undefined
    const status = req.query.status !== undefined ? Number(req.query.status) : undefined
    const startTime = req.query.startTime as string | undefined
    const endTime = req.query.endTime as string | undefined
    const result = await logService.getLoginLogs({ page, pageSize, username, status, startTime, endTime })
    success(res, result)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/dashboard', async (_req: Request, res: Response): Promise<void> => {
  try {
    const stats = await logService.getDashboardStats()
    success(res, stats)
  } catch (error: any) {
    fail(res, error.message)
  }
})

export default router
