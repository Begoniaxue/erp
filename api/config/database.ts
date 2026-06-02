import dotenv from 'dotenv'
dotenv.config()

export const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'erp_system',
}

export const authConfig = {
  jwtSecret: process.env.JWT_SECRET || 'erp-jwt-secret-2024',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '24h',
  signSecret: process.env.SIGN_SECRET || 'erp-secret-key-2024',
}
