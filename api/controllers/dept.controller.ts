import { Request, Response } from 'express';
import { body, param, query, validationResult } from 'express-validator';
import { success, error } from '../common/result.js';
import logger from '../common/logger.js';
import deptService from '../services/dept.service.js';
import type {
  DeptItem,
  DeptTreeItem,
} from '@shared/types';

export const listValidationRules = [
  query('deptName').optional().isString().withMessage('部门名称必须是字符串'),
  query('status').optional().isInt({ min: 0, max: 1 }).withMessage('状态值不正确'),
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
      deptName: req.query.deptName as string,
      status: req.query.status ? Number(req.query.status) : undefined,
    };

    const result: DeptTreeItem[] = await deptService.list(params);
    res.json(success(result));
  } catch (err) {
    logger.error('获取部门列表失败:', err);
    if (err instanceof Error) {
      return res.json(error(err.message));
    }
    res.json(error('获取部门列表失败'));
  }
};

export const getByIdValidationRules = [
  param('id').isInt({ min: 1 }).withMessage('部门ID必须是正整数'),
];

export const getById = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.json(error(errors.array()[0].msg));
    }

    const id = Number(req.params.id);
    const result: DeptItem | null = await deptService.getById(id);

    if (!result) {
      return res.json(error('部门不存在'));
    }

    res.json(success(result));
  } catch (err) {
    logger.error('获取部门详情失败:', err);
    if (err instanceof Error) {
      return res.json(error(err.message));
    }
    res.json(error('获取部门详情失败'));
  }
};

export const createValidationRules = [
  body('name').notEmpty().withMessage('部门名称不能为空'),
  body('sort').isInt().withMessage('排序必须是数字'),
];

export const create = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.json(error(errors.array()[0].msg));
    }

    const data = req.body as DeptItem;
    const result: DeptItem = await deptService.create(data);
    res.json(success(result, '创建成功'));
  } catch (err) {
    logger.error('创建部门失败:', err);
    if (err instanceof Error) {
      return res.json(error(err.message));
    }
    res.json(error('创建部门失败'));
  }
};

export const updateValidationRules = [
  param('id').isInt({ min: 1 }).withMessage('部门ID必须是正整数'),
  body('name').optional().notEmpty().withMessage('部门名称不能为空'),
  body('sort').optional().isInt().withMessage('排序必须是数字'),
];

export const update = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.json(error(errors.array()[0].msg));
    }

    const id = Number(req.params.id);
    const data = req.body as DeptItem;
    data.id = id;

    const result: DeptItem = await deptService.update(id, data);
    res.json(success(result, '更新成功'));
  } catch (err) {
    logger.error('更新部门失败:', err);
    if (err instanceof Error) {
      return res.json(error(err.message));
    }
    res.json(error('更新部门失败'));
  }
};

export const removeValidationRules = [
  param('id').isInt({ min: 1 }).withMessage('部门ID必须是正整数'),
];

export const remove = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.json(error(errors.array()[0].msg));
    }

    const id = Number(req.params.id);
    await deptService.remove(id);
    res.json(success(null, '删除成功'));
  } catch (err) {
    logger.error('删除部门失败:', err);
    if (err instanceof Error) {
      return res.json(error(err.message));
    }
    res.json(error('删除部门失败'));
  }
};

export const listAll = async (req: Request, res: Response) => {
  try {
    const result: DeptItem[] = await deptService.listAll();
    res.json(success(result));
  } catch (err) {
    logger.error('获取所有部门失败:', err);
    if (err instanceof Error) {
      return res.json(error(err.message));
    }
    res.json(error('获取所有部门失败'));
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
  listAll,
};
