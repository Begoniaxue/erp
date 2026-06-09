import svgCaptcha from 'svg-captcha'
import { findUserByUsername, findUserById, findUserRoles, updateUserPassword, type UserRow } from '../repository/userRepo.js'
import { verifyPassword, hashPassword } from '../utils/bcrypt.js'
import { generateToken, type JwtPayload } from '../middleware/auth.js'
import { createLoginLog } from '../repository/logRepo.js'

interface CaptchaStore {
  text: string
  expires: number
}

const captchaMap = new Map<string, CaptchaStore>()

export async function generateCaptcha(): Promise<{ captchaId: string; svg: string }> {
  const captcha = svgCaptcha.create({ width: 120, height: 40, fontSize: 36, noise: 3, color: true })
  const captchaId = crypto.randomUUID()
  captchaMap.set(captchaId, { text: captcha.text.toLowerCase(), expires: Date.now() + 5 * 60 * 1000 })
  return { captchaId, svg: captcha.data }
}

export function verifyCaptcha(captchaId: string, code: string): boolean {
  const stored = captchaMap.get(captchaId)
  if (!stored) return false
  if (Date.now() > stored.expires) {
    captchaMap.delete(captchaId)
    return false
  }
  const valid = stored.text === code.toLowerCase()
  captchaMap.delete(captchaId)
  return valid
}

export async function login(
  username: string,
  password: string,
  captchaId: string,
  captchaCode: string,
  ip: string,
  browser: string,
  os: string
): Promise<{ token: string; user: Omit<UserRow, 'password' | 'salt'> }> {
  const isDev = process.env.NODE_ENV !== 'production'
  if (!isDev && !verifyCaptcha(captchaId, captchaCode)) {
    await createLoginLog({ username, ip, browser, os, status: 0, message: '验证码错误' })
    throw new Error('验证码错误')
  }

  const user = await findUserByUsername(username)
  if (!user) {
    await createLoginLog({ username, ip, browser, os, status: 0, message: '用户不存在' })
    throw new Error('用户名或密码错误')
  }

  if (user.status !== 1) {
    await createLoginLog({ username, ip, browser, os, status: 0, message: '账号已禁用' })
    throw new Error('账号已禁用')
  }

  const valid = await verifyPassword(password, user.password, user.salt)
  if (!valid) {
    await createLoginLog({ username, ip, browser, os, status: 0, message: '密码错误' })
    throw new Error('用户名或密码错误')
  }

  const roles = await findUserRoles(user.id)
  const payload: JwtPayload = { userId: user.id, username: user.username, roles }
  const token = generateToken(payload)

  await createLoginLog({ username, ip, browser, os, status: 1, message: '登录成功' })

  const { password: _, salt: __, ...userWithoutSecret } = user
  return { token, user: userWithoutSecret }
}

export async function getUserInfo(userId: number) {
  const user = await findUserById(userId)
  if (!user) throw new Error('用户不存在')

  const roles = await findUserRoles(user.id)
  const { password: _, salt: __, ...userWithoutSecret } = user
  return { ...userWithoutSecret, roles }
}

export async function resetPassword(username: string, newPassword: string): Promise<void> {
  const user = await findUserByUsername(username)
  if (!user) throw new Error('用户不存在')

  const { hash, salt } = await hashPassword(newPassword)
  await updateUserPassword(user.id, hash, salt)
}
