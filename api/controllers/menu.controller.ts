import { Request, Response } from 'express';
import { body, param, query, validationResult } from 'express-validator';
import { success, error } from '../common/result.js';
import logger from '../common/logger.js';
import menuService from '../services/menu.service.js';
import type {
  MenuItem,
  MenuTreeItem,
} from '@shared/types';

export const listValidationRules = [
  query('menuName').optional().isString().withMessage('菜单名称必须是字符串'),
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
      menuName: req.query.menuName as string,
      status: req.query.status ? Number(req.query.status) : undefined,
    };

    const result: MenuTreeItem[] = await menuService.list(params);
    res.json(success(result));
  } catch (err) {
    logger.error('获取菜单列表失败:', err);
    if (err instanceof Error) {
      return res.json(error(err.message));
    }
    res.json(error('获取菜单列表失败'));
  }
};

export const getByIdValidationRules = [
  param('id').isInt({ min: 1 }).withMessage('菜单ID必须是正整数'),
];

export const getById = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.json(error(errors.array()[0].msg));
    }

    const id = Number(req.params.id);
    const result: MenuItem | null = await menuService.getById(id);

    if (!result) {
      return res.json(error('菜单不存在'));
    }

    res.json(success(result));
  } catch (err) {
    logger.error('获取菜单详情失败:', err);
    if (err instanceof Error) {
      return res.json(error(err.message));
    }
    res.json(error('获取菜单详情失败'));
  }
};

export const createValidationRules = [
  body('name').notEmpty().withMessage('菜单名称不能为空'),
  body('type').isInt({ min: 0, max: 2 }).withMessage('菜单类型值不正确'),
  body('sort').isInt().withMessage('排序必须是数字'),
];

export const create = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.json(error(errors.array()[0].msg));
    }

    const data = req.body as MenuItem;
    const result: MenuItem = await menuService.create(data);
    res.json(success(result, '创建成功'));
  } catch (err) {
    logger.error('创建菜单失败:', err);
    if (err instanceof Error) {
      return res.json(error(err.message));
    }
    res.json(error('创建菜单失败'));
  }
};

export const updateValidationRules = [
  param('id').isInt({ min: 1 }).withMessage('菜单ID必须是正整数'),
  body('name').optional().notEmpty().withMessage('菜单名称不能为空'),
  body('type').optional().isInt({ min: 0, max: 2 }).withMessage('菜单类型值不正确'),
  body('sort').optional().isInt().withMessage('排序必须是数字'),
];

export const update = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.json(error(errors.array()[0].msg));
    }

    const id = Number(req.params.id);
    const data = req.body as MenuItem;
    data.id = id;

    const result: MenuItem = await menuService.update(id, data);
    res.json(success(result, '更新成功'));
  } catch (err) {
    logger.error('更新菜单失败:', err);
    if (err instanceof Error) {
      return res.json(error(err.message));
    }
    res.json(error('更新菜单失败'));
  }
};

export const removeValidationRules = [
  param('id').isInt({ min: 1 }).withMessage('菜单ID必须是正整数'),
];

export const remove = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.json(error(errors.array()[0].msg));
    }

    const id = Number(req.params.id);
    await menuService.remove(id);
    res.json(success(null, '删除成功'));
  } catch (err) {
    logger.error('删除菜单失败:', err);
    if (err instanceof Error) {
      return res.json(error(err.message));
    }
    res.json(error('删除菜单失败'));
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
};
