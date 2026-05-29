import { Request, Response } from 'express';
import { body, param, query, validationResult } from 'express-validator';
import { success, error } from '../common/result.js';
import logger from '../common/logger.js';
import userService from '../services/user.service.js';
import type {
  UserItem,
  UserCreateRequest,
  UserUpdateRequest,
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
      username: req.query.username as string,
      phone: req.query.phone as string,
      status: req.query.status ? Number(req.query.status) : undefined,
      deptId: req.query.deptId ? Number(req.query.deptId) : undefined,
      orderByColumn: req.query.orderByColumn as string,
      isAsc: req.query.isAsc as string,
    };

    const result: PageResponse<UserItem> = await userService.list(params);
    res.json(success(result));
  } catch (err) {
    logger.error('获取用户列表失败:', err);
    if (err instanceof Error) {
      return res.json(error(err.message));
    }
    res.json(error('获取用户列表失败'));
  }
};

export const getByIdValidationRules = [
  param('id').isInt({ min: 1 }).withMessage('用户ID必须是正整数'),
];

export const getById = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.json(error(errors.array()[0].msg));
    }

    const id = Number(req.params.id);
    const result: UserItem | null = await userService.getById(id);

    if (!result) {
      return res.json(error('用户不存在'));
    }

    res.json(success(result));
  } catch (err) {
    logger.error('获取用户详情失败:', err);
    if (err instanceof Error) {
      return res.json(error(err.message));
    }
    res.json(error('获取用户详情失败'));
  }
};

export const createValidationRules = [
  body('username').notEmpty().withMessage('用户名不能为空'),
  body('password').notEmpty().withMessage('密码不能为空'),
  body('nickname').notEmpty().withMessage('昵称不能为空'),
];

export const create = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.json(error(errors.array()[0].msg));
    }

    const data = req.body as UserCreateRequest;
    const result: UserItem = await userService.create(data);
    res.json(success(result, '创建成功'));
  } catch (err) {
    logger.error('创建用户失败:', err);
    if (err instanceof Error) {
      return res.json(error(err.message));
    }
    res.json(error('创建用户失败'));
  }
};

export const updateValidationRules = [
  param('id').isInt({ min: 1 }).withMessage('用户ID必须是正整数'),
  body('nickname').optional().notEmpty().withMessage('昵称不能为空'),
];

export const update = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.json(error(errors.array()[0].msg));
    }

    const id = Number(req.params.id);
    const data = req.body as UserUpdateRequest;
    data.id = id;

    const result: UserItem = await userService.update(id, data);
    res.json(success(result, '更新成功'));
  } catch (err) {
    logger.error('更新用户失败:', err);
    if (err instanceof Error) {
      return res.json(error(err.message));
    }
    res.json(error('更新用户失败'));
  }
};

export const removeValidationRules = [
  param('id').isInt({ min: 1 }).withMessage('用户ID必须是正整数'),
];

export const remove = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.json(error(errors.array()[0].msg));
    }

    const id = Number(req.params.id);
    await userService.remove(id);
    res.json(success(null, '删除成功'));
  } catch (err) {
    logger.error('删除用户失败:', err);
    if (err instanceof Error) {
      return res.json(error(err.message));
    }
    res.json(error('删除用户失败'));
  }
};

export const updateStatusValidationRules = [
  param('id').isInt({ min: 1 }).withMessage('用户ID必须是正整数'),
  body('status').isIn([0, 1]).withMessage('状态值不正确'),
];

export const updateStatus = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.json(error(errors.array()[0].msg));
    }

    const id = Number(req.params.id);
    const { status } = req.body;
    await userService.updateStatus(id, status);
    res.json(success(null, '状态更新成功'));
  } catch (err) {
    logger.error('更新用户状态失败:', err);
    if (err instanceof Error) {
      return res.json(error(err.message));
    }
    res.json(error('更新用户状态失败'));
  }
};

export const resetPasswordValidationRules = [
  param('id').isInt({ min: 1 }).withMessage('用户ID必须是正整数'),
  body('password').notEmpty().withMessage('密码不能为空'),
];

export const resetPassword = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.json(error(errors.array()[0].msg));
    }

    const id = Number(req.params.id);
    const { password } = req.body;
    await userService.resetPassword(id, password);
    res.json(success(null, '密码重置成功'));
  } catch (err) {
    logger.error('重置用户密码失败:', err);
    if (err instanceof Error) {
      return res.json(error(err.message));
    }
    res.json(error('重置用户密码失败'));
  }
};

export const listAll = async (req: Request, res: Response) => {
  try {
    const result: UserItem[] = await userService.listAll();
    res.json(success(result));
  } catch (err) {
    logger.error('获取所有用户失败:', err);
    if (err instanceof Error) {
      return res.json(error(err.message));
    }
    res.json(error('获取所有用户失败'));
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
  updateStatusValidationRules,
  updateStatus,
  resetPasswordValidationRules,
  resetPassword,
  listAll,
};
