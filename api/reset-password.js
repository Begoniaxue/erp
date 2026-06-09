import './bootstrap.js'
import mysql from 'mysql2/promise'
import { hashPassword } from './utils/bcrypt.js'

async function resetAdminPassword() {
  const { DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME } = process.env

  const connection = await mysql.createConnection({
    host: DB_HOST || 'localhost',
    port: Number(DB_PORT) || 3306,
    user: DB_USER || 'root',
    password: DB_PASSWORD || '',
    database: DB_NAME || 'erp_system'
  })

  console.log('Connected to MySQL server')

  const { hash, salt } = await hashPassword('admin123')
  
  await connection.execute(
    'UPDATE sys_user SET password = ?, salt = ? WHERE username = ?',
    [hash, salt, 'admin']
  )
  
  console.log('Admin password reset successfully!')
  console.log('Username: admin')
  console.log('Password: admin123')

  await connection.end()
}

resetAdminPassword().catch((err) => {
  console.error('Password reset failed:', err)
  process.exit(1)
})
