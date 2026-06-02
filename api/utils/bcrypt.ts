import bcrypt from 'bcryptjs'
import { v4 as uuidv4 } from 'uuid'

export async function hashPassword(password: string): Promise<{ hash: string; salt: string }> {
  const salt = uuidv4().replace(/-/g, '').substring(0, 16)
  const hash = await bcrypt.hash(password + salt, 10)
  return { hash, salt }
}

export async function verifyPassword(password: string, hash: string, salt: string): Promise<boolean> {
  return bcrypt.compare(password + salt, hash)
}
