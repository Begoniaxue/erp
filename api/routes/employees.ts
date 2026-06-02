import { Router, type Request, type Response } from 'express'
import multer from 'multer'
import path from 'path'
import ExcelJS from 'exceljs'
import * as employeeService from '../service/employeeService.js'
import { success, fail } from '../utils/response.js'
import { authMiddleware } from '../middleware/auth.js'
import { rbacMiddleware } from '../middleware/rbac.js'
import { findEmployees } from '../repository/employeeRepo.js'

const uploadDir = path.resolve(process.cwd(), 'uploads')

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadDir)
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname)
    cb(null, `${Date.now()}-${Math.random().toString(36).substring(2, 8)}${ext}`)
  }
})

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ['.jpg', '.jpeg', '.png', '.gif', '.pdf', '.doc', '.docx', '.xls', '.xlsx', '.zip']
    const ext = path.extname(file.originalname).toLowerCase()
    if (allowed.includes(ext)) {
      cb(null, true)
    } else {
      cb(new Error('不支持的文件类型'))
    }
  }
})

const excelUpload = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase()
    if (ext === '.xlsx' || ext === '.xls') {
      cb(null, true)
    } else {
      cb(new Error('只支持 Excel 文件'))
    }
  }
})

const router = Router()

router.use(authMiddleware)

router.get('/', rbacMiddleware('system:employee:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const page = Number(req.query.page) || 1
    const pageSize = Number(req.query.pageSize) || 10
    const deptId = req.query.deptId ? Number(req.query.deptId) : undefined
    const status = req.query.status !== undefined ? Number(req.query.status) : undefined
    const keyword = req.query.keyword as string | undefined
    const result = await employeeService.getEmployeeList({ page, pageSize, deptId, status, keyword })
    success(res, result)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/export', rbacMiddleware('system:employee:export'), async (req: Request, res: Response): Promise<void> => {
  try {
    const deptId = req.query.deptId ? Number(req.query.deptId) : undefined
    const status = req.query.status !== undefined ? Number(req.query.status) : undefined
    const keyword = req.query.keyword as string | undefined
    const result = await employeeService.exportEmployees({ deptId, status, keyword })

    const workbook = new ExcelJS.Workbook()
    const worksheet = workbook.addWorksheet('员工列表')
    worksheet.columns = [
      { header: '工号', key: 'emp_no', width: 15 },
      { header: '姓名', key: 'emp_name', width: 12 },
      { header: '性别', key: 'gender', width: 8 },
      { header: '手机号', key: 'phone', width: 15 },
      { header: '邮箱', key: 'email', width: 25 },
      { header: '部门', key: 'dept_name', width: 15 },
      { header: '岗位', key: 'position', width: 15 },
      { header: '入职日期', key: 'hire_date', width: 12 },
      { header: '状态', key: 'status', width: 8 }
    ]

    worksheet.addRows(result.list.map((e: any) => ({
      ...e,
      status: e.status === 1 ? '在职' : '离职'
    })))

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
    res.setHeader('Content-Disposition', 'attachment; filename=employees.xlsx')
    await workbook.xlsx.write(res)
    res.end()
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/import', rbacMiddleware('system:employee:import'), excelUpload.single('file'), async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.file) {
      fail(res, '请上传文件')
      return
    }

    const workbook = new ExcelJS.Workbook()
    await workbook.xlsx.readFile(req.file.path)
    const worksheet = workbook.worksheets[0]
    if (!worksheet) {
      fail(res, 'Excel 文件为空')
      return
    }

    let imported = 0
    let errors: string[] = []

    for (let i = 2; i <= worksheet.rowCount; i++) {
      const row = worksheet.getRow(i)
      const emp_no = row.getCell(1).value?.toString() || ''
      const emp_name = row.getCell(2).value?.toString() || ''
      const gender = row.getCell(3).value?.toString() || ''
      const phone = row.getCell(4).value?.toString() || ''
      const email = row.getCell(5).value?.toString() || ''
      const dept_name = row.getCell(6).value?.toString() || ''
      const position = row.getCell(7).value?.toString() || ''
      const hire_date = row.getCell(8).value?.toString() || ''

      if (!emp_no || !emp_name) {
        errors.push(`第${i}行: 工号和姓名不能为空`)
        continue
      }

      try {
        await employeeService.createEmployee({
          emp_name,
          emp_no,
          gender,
          phone,
          email,
          dept_id: 1,
          position,
          hire_date
        })
        imported++
      } catch (err: any) {
        errors.push(`第${i}行: ${err.message}`)
      }
    }

    success(res, { imported, errors })
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/:id', rbacMiddleware('system:employee:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const employee = await employeeService.getEmployeeById(id)
    success(res, employee)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/', rbacMiddleware('system:employee:add'), async (req: Request, res: Response): Promise<void> => {
  try {
    const { emp_name, emp_no, gender, phone, email, dept_id, position, hire_date } = req.body
    if (!emp_name || !emp_no || !dept_id) {
      fail(res, '姓名、工号、部门不能为空')
      return
    }
    const id = await employeeService.createEmployee({ emp_name, emp_no, gender, phone, email, dept_id, position, hire_date })
    success(res, { id })
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/:id', rbacMiddleware('system:employee:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const { emp_name, emp_no, gender, phone, email, dept_id, position, hire_date, status } = req.body
    await employeeService.updateEmployee(id, { emp_name, emp_no, gender, phone, email, dept_id, position, hire_date, status })
    success(res, null, '更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/:id/status', rbacMiddleware('system:employee:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    const { status } = req.body
    await employeeService.updateEmployeeStatus(id, status)
    success(res, null, '状态更新成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.delete('/:id', rbacMiddleware('system:employee:delete'), async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id)
    await employeeService.deleteEmployee(id)
    success(res, null, '删除成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/:id/attachments', rbacMiddleware('system:employee:edit'), upload.single('file'), async (req: Request, res: Response): Promise<void> => {
  try {
    const empId = Number(req.params.id)
    if (!req.file) {
      fail(res, '请上传文件')
      return
    }
    const attachmentId = await employeeService.uploadAttachment(empId, req.file)
    success(res, { id: attachmentId })
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/:id/attachments', rbacMiddleware('system:employee:list'), async (req: Request, res: Response): Promise<void> => {
  try {
    const empId = Number(req.params.id)
    const attachments = await employeeService.getEmployeeAttachments(empId)
    success(res, attachments)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.delete('/:empId/attachments/:attachmentId', rbacMiddleware('system:employee:edit'), async (req: Request, res: Response): Promise<void> => {
  try {
    const attachmentId = Number(req.params.attachmentId)
    await employeeService.deleteAttachment(attachmentId)
    success(res, null, '删除成功')
  } catch (error: any) {
    fail(res, error.message)
  }
})

export default router
