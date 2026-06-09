import express, { type Request, type Response } from 'express'
import * as dashboardService from '../service/dashboardService.js'
import * as dashboardRepo from '../repository/dashboardRepo.js'
import { success, fail } from '../utils/response.js'

const router = express.Router()

router.get('/stats', async (_req: Request, res: Response) => {
  try {
    const filters = _req.query
    const data = await dashboardService.getDashboardData(filters)
    success(res, data)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/report/:type', async (req: Request, res: Response) => {
  try {
    const { type } = req.params
    const filters = req.query
    const data = await dashboardService.getReportData(type, filters)
    success(res, data)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/export/:type', async (req: Request, res: Response) => {
  try {
    const { type } = req.params
    const filters = req.query
    const data = await dashboardService.getReportData(type, filters)
    const buffer = await dashboardService.exportToExcel(type, data, filters)

    const fileName = `${type}_report_${Date.now()}.xlsx`
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
    res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`)
    res.send(buffer)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/export/pdf', async (req: Request, res: Response) => {
  try {
    const { type, filters, htmlContent } = req.body
    const data = await dashboardService.getReportData(type, filters)

    success(res, {
      message: 'PDF导出功能需要前端使用打印功能实现',
      data
    })
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/alerts', async (_req: Request, res: Response) => {
  try {
    const filters = _req.query
    const data = await dashboardService.getTodoAlerts(filters)
    success(res, data)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/alerts/refresh', async (_req: Request, res: Response) => {
  try {
    const result = await dashboardService.refreshAlerts()
    success(res, result)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/alerts/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params
    const { status, handledBy, handledRemark } = req.body
    const result = await dashboardService.handleAlert(Number(id), status, handledBy, handledRemark)
    success(res, result)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/templates', async (_req: Request, res: Response) => {
  try {
    const { templateType, createdBy } = _req.query
    const data = await dashboardService.getReportTemplates(
      templateType as string,
      createdBy ? Number(createdBy) : undefined
    )
    success(res, data)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/templates', async (req: Request, res: Response) => {
  try {
    const data = req.body
    const id = await dashboardService.createReportTemplate(data)
    success(res, { id })
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.put('/templates/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params
    const data = req.body
    const result = await dashboardService.updateReportTemplate(Number(id), data)
    success(res, result)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.delete('/templates/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params
    const result = await dashboardService.deleteReportTemplate(Number(id))
    success(res, result)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/query-conditions/:reportType', async (req: Request, res: Response) => {
  try {
    const { reportType } = req.params
    const { createdBy } = req.query
    const data = await dashboardService.getQueryConditions(
      reportType,
      createdBy ? Number(createdBy) : undefined
    )
    success(res, data)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.post('/query-conditions', async (req: Request, res: Response) => {
  try {
    const data = req.body
    const id = await dashboardService.saveQueryCondition(data)
    success(res, { id })
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.delete('/query-conditions/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params
    const result = await dashboardService.deleteQueryCondition(Number(id))
    success(res, result)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/low-stock', async (_req: Request, res: Response) => {
  try {
    const data = await dashboardRepo.getLowStockItems()
    success(res, data)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/sales-trend', async (_req: Request, res: Response) => {
  try {
    const filters = _req.query
    const data = await dashboardRepo.getSalesTrend(filters)
    success(res, data)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/top-products', async (_req: Request, res: Response) => {
  try {
    const filters = _req.query
    const data = await dashboardRepo.getTopSellingProducts(filters)
    success(res, data)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/inventory-by-category', async (_req: Request, res: Response) => {
  try {
    const data = await dashboardRepo.getInventoryByCategory()
    success(res, data)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/sales-by-employee', async (_req: Request, res: Response) => {
  try {
    const filters = _req.query
    const data = await dashboardRepo.getSalesByEmployee(filters)
    success(res, data)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/production-efficiency', async (_req: Request, res: Response) => {
  try {
    const filters = _req.query
    const data = await dashboardRepo.getProductionEfficiency(filters)
    success(res, data)
  } catch (error: any) {
    fail(res, error.message)
  }
})

router.get('/monthly-comparison', async (_req: Request, res: Response) => {
  try {
    const filters = _req.query
    const data = await dashboardRepo.getMonthlyComparison(filters)
    success(res, data)
  } catch (error: any) {
    fail(res, error.message)
  }
})

export default router
