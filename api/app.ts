import './bootstrap.js'
import express, {
  type Request,
  type Response,
  type NextFunction,
} from 'express'
import cors from 'cors'
import path from 'path'
import { fileURLToPath } from 'url'
import authRoutes from './routes/auth.js'
import roleRoutes from './routes/roles.js'
import menuRoutes from './routes/menus.js'
import deptRoutes from './routes/depts.js'
import employeeRoutes from './routes/employees.js'
import logRoutes from './routes/logs.js'
import onlineUserRoutes from './routes/onlineUsers.js'
import purchaseRoutes from './routes/purchase.js'
import salesRoutes from './routes/sales.js'
import inventoryRoutes from './routes/inventory.js'
import manufacturingRoutes from './routes/manufacturing.js'
import financeRoutes from './routes/finance.js'
import hrRoutes from './routes/hr.js'
import dashboardRoutes from './routes/dashboard.js'
import { signVerifyMiddleware } from './middleware/signVerify.js'
import { operationLogMiddleware } from './middleware/operationLog.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app: express.Application = express()

app.use(cors())
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

app.use(signVerifyMiddleware)
app.use(operationLogMiddleware)

app.use('/uploads', express.static(path.resolve(process.cwd(), 'uploads')))

app.use('/api/auth', authRoutes)
app.use('/api/roles', roleRoutes)
app.use('/api/menus', menuRoutes)
app.use('/api/depts', deptRoutes)
app.use('/api/employees', employeeRoutes)
app.use('/api/logs', logRoutes)
app.use('/api/online-users', onlineUserRoutes)
app.use('/api/purchase', purchaseRoutes)
app.use('/api/sales', salesRoutes)
app.use('/api/inventory', inventoryRoutes)
app.use('/api/manufacturing', manufacturingRoutes)
app.use('/api/finance', financeRoutes)
app.use('/api/hr', hrRoutes)
app.use('/api/dashboard', dashboardRoutes)

app.use('/api/health', (_req: Request, res: Response): void => {
  res.status(200).json({ success: true, message: 'ok' })
})

app.use((error: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error('Server error:', error)
  res.status(500).json({ code: -1, message: '服务器内部错误', data: null })
})

app.use((_req: Request, res: Response) => {
  res.status(404).json({ code: 404, message: 'API not found', data: null })
})

export default app
