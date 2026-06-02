import { Router, type Request, type Response } from 'express'
import { success, fail } from '../utils/response.js'
import { authMiddleware } from '../middleware/auth.js'
import { rbacMiddleware } from '../middleware/rbac.js'
import { verifyToken } from '../middleware/auth.js'

interface OnlineUser {
  userId: number
  username: string
  roles: string[]
  loginTime: number
  token: string
}

const onlineUsers = new Map<string, OnlineUser>()

export function addOnlineUser(token: string, userId: number, username: string, roles: string[]): void {
  onlineUsers.set(token, { userId, username, roles, loginTime: Date.now(), token })
}

export function removeOnlineUser(token: string): void {
  onlineUsers.delete(token)
}

const router = Router()

router.use(authMiddleware)

router.get('/', rbacMiddleware('system:online:list'), async (_req: Request, res: Response): Promise<void> => {
  try {
    const users = Array.from(onlineUsers.values()).map(u => ({
      userId: u.userId,
      username: u.username,
      roles: u.roles,
      loginTime: u.loginTime
    }))
    success(res, users)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.delete('/:token', rbacMiddleware('system:online:force'), async (req: Request, res: Response): Promise<void> => {
  try {
    const token = req.params.token
    onlineUsers.delete(token)
    success(res, null, '已强制下线')
  } catch (error: any) {
    fail(res, error.message)
  }
})

export default router
