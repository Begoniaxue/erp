import { Request, Response } from 'express';
import { body, param, query, validationResult } from 'express-validator';
import { success, error } from '../common/result.js';
import logger from '../common/logger.js';
import employeeService from '../services/employee.service.js';
import type {
  EmployeeItem,
  EmployeeCreateRequest,
  EmployeeUpdateRequest,
  EmployeeAttachment,
  PageResponse,
} from '@shared/types';

export const listValidationRules = [
  query('pageNum').optional().isInt({ min: 1 }).withMessage('pageNum必须是正整数'),
  query('pageSize').optional().isInt({ min: 1, max: 100 }).withMessage('pageSize必须在1-100之间'),
];

export const list = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.json(error(errors.array()[0].msg));
    }

    const params = {
      pageNum: Number(req.query.pageNum) || 1,
      pageSize: Number(req.query.pageSize) || 10,
      employeeNo: req.query.employeeNo as string,
      employeeName: req.query.employeeName as string,
      phone: req.query.phone as string,
      deptId: req.query.deptId ? Number(req.query.deptId) : undefined,
      positionId: req.query.positionId ? Number(req.query.positionId) : undefined,
      status: req.query.status ? Number(req.query.status) : undefined,
      orderByColumn: req.query.orderByColumn as string,
      isAsc: req.query.isAsc as string,
    };

    const result: PageResponse<EmployeeItem> = await employeeService.list(params);
    res.json(success(result));
  } catch (err) {
    logger.error('获取员工列表失败:', err);
    if (err instanceof Error) {
      return res.json(error(err.message));
    }
    res.json(error('获取员工列表失败'));
  }
};

export const getByIdValidationRules = [
  param('id').isInt({ min: 1 }).withMessage('员工ID必须是正整数'),
];

export const getById = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.json(error(errors.array()[0].msg));
    }

    const id = Number(req.params.id);
    const result: EmployeeItem | null = await employeeService.getById(id);

    if (!result) {
      return res.json(error('员工不存在'));
    }

    res.json(success(result));
  } catch (err) {
    logger.error('获取员工详情失败:', err);
    if (err instanceof Error) {
      return res.json(error(err.message));
    }
    res.json(error('获取员工详情失败'));
  }
};

export const createValidationRules = [
  body('employeeNo').notEmpty().withMessage('员工编号不能为空'),
  body('name').notEmpty().withMessage('员工姓名不能为空'),
];

export const create = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.json(error(errors.array()[0].msg));
    }

    const data = req.body as EmployeeCreateRequest;
    const files = req.files as any[];
    const result: EmployeeItem = await employeeService.create(data, files);
    res.json(success(result, '创建成功'));
  } catch (err) {
    logger.error('创建员工失败:', err);
    if (err instanceof Error) {
      return res.json(error(err.message));
    }
    res.json(error('创建员工失败'));
  }
};

export const updateValidationRules = [
  param('id').isInt({ min: 1 }).withMessage('员工ID必须是正整数'),
  body('employeeNo').optional().notEmpty().withMessage('员工编号不能为空'),
  body('name').optional().notEmpty().withMessage('员工姓名不能为空'),
];

export const update = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.json(error(errors.array()[0].msg));
    }

    const id = Number(req.params.id);
    const data = req.body as EmployeeUpdateRequest;
    data.id = id;
    const files = req.files as any[];

    const result: EmployeeItem = await employeeService.update(id, data, files);
    res.json(success(result, '更新成功'));
  } catch (err) {
    logger.error('更新员工失败:', err);
    if (err instanceof Error) {
      return res.json(error(err.message));
    }
    res.json(error('更新员工失败'));
  }
};

export const removeValidationRules = [
  param('id').isInt({ min: 1 }).withMessage('员工ID必须是正整数'),
];

export const remove = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.json(error(errors.array()[0].msg));
    }

    const id = Number(req.params.id);
    await employeeService.remove(id);
    res.json(success(null, '删除成功'));
  } catch (err) {
    logger.error('删除员工失败:', err);
    if (err instanceof Error) {
      return res.json(error(err.message));
    }
    res.json(error('删除员工失败'));
  }
};

export const importData = async (req: Request, res: Response) => {
  try {
    const file = req.file;
    if (!file) {
      return res.json(error('请选择要导入的文件'));
    }

    const result = await employeeService.importData(file);
    res.json(success(result, result.msg));
  } catch (err) {
    logger.error('导入员工失败:', err);
    if (err instanceof Error) {
      return res.json(error(err.message));
    }
    res.json(error('导入员工失败'));
  }
};

export const exportData = async (req: Request, res: Response) => {
  try {
    const params = {
      employeeNo: req.query.employeeNo as string,
      employeeName: req.query.employeeName as string,
      phone: req.query.phone as string,
      deptId: req.query.deptId ? Number(req.query.deptId) : undefined,
      positionId: req.query.positionId ? Number(req.query.positionId) : undefined,
      status: req.query.status ? Number(req.query.status) : undefined,
    };

    const buffer: Buffer = await employeeService.exportData(params);
    const fileName = `员工数据_${new Date().toISOString().split('T')[0]}.xlsx`;

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename*=UTF-8''${encodeURIComponent(fileName)}`);
    res.send(buffer);
  } catch (err) {
    logger.error('导出员工失败:', err);
    if (err instanceof Error) {
      return res.json(error(err.message));
    }
    res.json(error('导出员工失败'));
  }
};

export const uploadAttachmentValidationRules = [
  param('id').isInt({ min: 1 }).withMessage('员工ID必须是正整数'),
];

export const uploadAttachment = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.json(error(errors.array()[0].msg));
    }

    const employeeId = Number(req.params.id);
    const file = req.file;

    if (!file) {
      return res.json(error('请选择要上传的文件'));
    }

    const result: EmployeeAttachment = await employeeService.uploadAttachment(employeeId, file);
    res.json(success(result, '上传成功'));
  } catch (err) {
    logger.error('上传附件失败:', err);
    if (err instanceof Error) {
      return res.json(error(err.message));
    }
    res.json(error('上传附件失败'));
  }
};

export const deleteAttachmentValidationRules = [
  param('id').isInt({ min: 1 }).withMessage('员工ID必须是正整数'),
  param('attachmentId').isInt({ min: 1 }).withMessage('附件ID必须是正整数'),
];

export const deleteAttachment = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.json(error(errors.array()[0].msg));
    }

    const attachmentId = Number(req.params.attachmentId);
    await employeeService.deleteAttachment(attachmentId);
    res.json(success(null, '删除成功'));
  } catch (err) {
    logger.error('删除附件失败:', err);
    if (err instanceof Error) {
      return res.json(error(err.message));
    }
    res.json(error('删除附件失败'));
  }
};

export const getAttachmentsValidationRules = [
  param('id').isInt({ min: 1 }).withMessage('员工ID必须是正整数'),
];

export const getAttachments = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.json(error(errors.array()[0].msg));
    }

    const employeeId = Number(req.params.id);
    const result: EmployeeAttachment[] = await employeeService.getAttachments(employeeId);
    res.json(success(result));
  } catch (err) {
    logger.error('获取附件列表失败:', err);
    if (err instanceof Error) {
      return res.json(error(err.message));
    }
    res.json(error('获取附件列表失败'));
  }
};

export default {
  listValidationRules,
  list,
  getByIdValidationRules,
  getById,
  createValidationRules,
  create,
  updateValidationRules,
  update,
  removeValidationRules,
  remove,
  importData,
  exportData,
  uploadAttachmentValidationRules,
  uploadAttachment,
  deleteAttachmentValidationRules,
  deleteAttachment,
  getAttachmentsValidationRules,
  getAttachments,
};
