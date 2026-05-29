import { Request, Response } from 'express';
import { body, query, validationResult } from 'express-validator';
import { success, error } from '../common/result.js';
import logger from '../common/logger.js';
import logService from '../services/log.service.js';
import type {
  OperationLogItem,
  LoginLogItem,
  PageResponse,
} from '@shared/types';

export const operationLogListValidationRules = [
  query('pageNum').optional().isInt({ min: 1 }).withMessage('pageNum必须是正整数'),
  query('pageSize').optional().isInt({ min: 1, max: 100 }).withMessage('pageSize必须在1-100之间'),
];

export const operationLogList = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.json(error(errors.array()[0].msg));
    }

    const params = {
      pageNum: Number(req.query.pageNum) || 1,
      pageSize: Number(req.query.pageSize) || 10,
      module: req.query.module as string,
      operatorName: req.query.operatorName as string,
      type: req.query.type as string,
      status: req.query.status ? Number(req.query.status) : undefined,
      beginTime: req.query.beginTime as string,
      endTime: req.query.endTime as string,
      orderByColumn: req.query.orderByColumn as string,
      isAsc: req.query.isAsc as string,
    };

    const result: PageResponse<OperationLogItem> = await logService.operationLogList(params);
    res.json(success(result));
  } catch (err) {
    logger.error('获取操作日志列表失败:', err);
    if (err instanceof Error) {
      return res.json(error(err.message));
    }
    res.json(error('获取操作日志列表失败'));
  }
};

export const loginLogListValidationRules = [
  query('pageNum').optional().isInt({ min: 1 }).withMessage('pageNum必须是正整数'),
  query('pageSize').optional().isInt({ min: 1, max: 100 }).withMessage('pageSize必须在1-100之间'),
];

export const loginLogList = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.json(error(errors.array()[0].msg));
    }

    const params = {
      pageNum: Number(req.query.pageNum) || 1,
      pageSize: Number(req.query.pageSize) || 10,
      username: req.query.username as string,
      status: req.query.status ? Number(req.query.status) : undefined,
      beginTime: req.query.beginTime as string,
      endTime: req.query.endTime as string,
      orderByColumn: req.query.orderByColumn as string,
      isAsc: req.query.isAsc as string,
    };

    const result: PageResponse<LoginLogItem> = await logService.loginLogList(params);
    res.json(success(result));
  } catch (err) {
    logger.error('获取登录日志列表失败:', err);
    if (err instanceof Error) {
      return res.json(error(err.message));
    }
    res.json(error('获取登录日志列表失败'));
  }
};

export const deleteOperationLogValidationRules = [
  body('ids').isArray({ min: 1 }).withMessage('请选择要删除的记录'),
];

export const deleteOperationLog = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.json(error(errors.array()[0].msg));
    }

    const { ids } = req.body;
    await logService.deleteOperationLog(ids);
    res.json(success(null, '删除成功'));
  } catch (err) {
    logger.error('删除操作日志失败:', err);
    if (err instanceof Error) {
      return res.json(error(err.message));
    }
    res.json(error('删除操作日志失败'));
  }
};

export const deleteLoginLogValidationRules = [
  body('ids').isArray({ min: 1 }).withMessage('请选择要删除的记录'),
];

export const deleteLoginLog = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.json(error(errors.array()[0].msg));
    }

    const { ids } = req.body;
    await logService.deleteLoginLog(ids);
    res.json(success(null, '删除成功'));
  } catch (err) {
    logger.error('删除登录日志失败:', err);
    if (err instanceof Error) {
      return res.json(error(err.message));
    }
    res.json(error('删除登录日志失败'));
  }
};

export const cleanOperationLog = async (req: Request, res: Response) => {
  try {
    await logService.cleanOperationLog();
    res.json(success(null, '清空成功'));
  } catch (err) {
    logger.error('清空操作日志失败:', err);
    if (err instanceof Error) {
      return res.json(error(err.message));
    }
    res.json(error('清空操作日志失败'));
  }
};

export const cleanLoginLog = async (req: Request, res: Response) => {
  try {
    await logService.cleanLoginLog();
    res.json(success(null, '清空成功'));
  } catch (err) {
    logger.error('清空登录日志失败:', err);
    if (err instanceof Error) {
      return res.json(error(err.message));
    }
    res.json(error('清空登录日志失败'));
  }
};

export const exportOperationLog = async (req: Request, res: Response) => {
  try {
    const params = {
      module: req.query.module as string,
      operatorName: req.query.operatorName as string,
      type: req.query.type as string,
      status: req.query.status ? Number(req.query.status) : undefined,
      beginTime: req.query.beginTime as string,
      endTime: req.query.endTime as string,
    };

    const buffer: Buffer = await logService.exportOperationLog(params);
    const fileName = `操作日志_${new Date().toISOString().split('T')[0]}.xlsx`;

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename*=UTF-8''${encodeURIComponent(fileName)}`);
    res.send(buffer);
  } catch (err) {
    logger.error('导出操作日志失败:', err);
    if (err instanceof Error) {
      return res.json(error(err.message));
    }
    res.json(error('导出操作日志失败'));
  }
};

export const exportLoginLog = async (req: Request, res: Response) => {
  try {
    const params = {
      username: req.query.username as string,
      status: req.query.status ? Number(req.query.status) : undefined,
      beginTime: req.query.beginTime as string,
      endTime: req.query.endTime as string,
    };

    const buffer: Buffer = await logService.exportLoginLog(params);
    const fileName = `登录日志_${new Date().toISOString().split('T')[0]}.xlsx`;

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename*=UTF-8''${encodeURIComponent(fileName)}`);
    res.send(buffer);
  } catch (err) {
    logger.error('导出登录日志失败:', err);
    if (err instanceof Error) {
      return res.json(error(err.message));
    }
    res.json(error('导出登录日志失败'));
  }
};

export default {
  operationLogListValidationRules,
  operationLogList,
  loginLogListValidationRules,
  loginLogList,
  deleteOperationLogValidationRules,
  deleteOperationLog,
  deleteLoginLogValidationRules,
  deleteLoginLog,
  cleanOperationLog,
  cleanLoginLog,
  exportOperationLog,
  exportLoginLog,
};
