import { Router, type Request, type Response } from 'express'
import * as authService from '../service/authService.js'
import * as menuService from '../service/menuService.js'
import { success, fail } from '../utils/response.js'
import { authMiddleware } from '../middleware/auth.js'

const router = Router()

router.get('/captcha', async (_req: Request, res: Response): Promise<void> => {
  try {
    const result = await authService.generateCaptcha()
    success(res, result)
  } catch (error: any) {
    fail(res, error.message || '生成验证码失败')
  }
})

router.post('/login', async (req: Request, res: Response): Promise<void> => {
  try {
    const { username, password, captchaId, captchaCode } = req.body
    if (!username || !password || !captchaId || !captchaCode) {
      fail(res, '请填写完整的登录信息')
      return
    }

    const ip = req.ip || req.socket.remoteAddress || ''
    const userAgent = req.headers['user-agent'] || ''
    const browser = userAgent.split(' ').pop() || 'Unknown'
    const os = userAgent.includes('Windows') ? 'Windows' : userAgent.includes('Mac') ? 'macOS' : userAgent.includes('Linux') ? 'Linux' : 'Unknown'

    const result = await authService.login(username, password, captchaId, captchaCode, ip, browser, os)
    success(res, result)
  } catch (error: any) {
    fail(res, error.message || '登录失败')
  }
})

router.post('/logout', async (_req: Request, res: Response): Promise<void> => {
  success(res, null, '退出成功')
})

router.post('/reset-password', async (req: Request, res: Response): Promise<void> => {
  try {
    const { username, newPassword } = req.body
    if (!username || !newPassword) {
      fail(res, '请填写完整信息')
      return
    }
    await authService.resetPassword(username, newPassword)
    success(res, null, '密码重置成功')
  } catch (error: any) {
    fail(res, error.message || '密码重置失败')
  }
})

router.get('/userinfo', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      fail(res, '未授权', -1, 401)
      return
    }
    const info = await authService.getUserInfo(req.user.userId)
    success(res, info)
  } catch (error: any) {
    fail(res, error.message || '获取用户信息失败')
  }
})

router.get('/menus', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      fail(res, '未授权', -1, 401)
      return
    }
    const menus = await menuService.getUserMenus(req.user.roles)
    const permissions = await menuService.getUserPermissions(req.user.roles)
    success(res, { menus, permissions })
  } catch (error: any) {
    fail(res, error.message || '获取菜单失败')
  }
})

export default router
