import { Request, Response } from 'express';
import { body, param, query, validationResult } from 'express-validator';
import { success, error } from '../common/result.js';
import logger from '../common/logger.js';
import roleService from '../services/role.service.js';
import type {
  RoleItem,
  RoleCreateRequest,
  RoleUpdateRequest,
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
      roleName: req.query.roleName as string,
      roleCode: req.query.roleCode as string,
      status: req.query.status ? Number(req.query.status) : undefined,
      orderByColumn: req.query.orderByColumn as string,
      isAsc: req.query.isAsc as string,
    };

    const result: PageResponse<RoleItem> = await roleService.list(params);
    res.json(success(result));
  } catch (err) {
    logger.error('获取角色列表失败:', err);
    if (err instanceof Error) {
      return res.json(error(err.message));
    }
    res.json(error('获取角色列表失败'));
  }
};

export const getByIdValidationRules = [
  param('id').isInt({ min: 1 }).withMessage('角色ID必须是正整数'),
];

export const getById = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.json(error(errors.array()[0].msg));
    }

    const id = Number(req.params.id);
    const result: RoleItem | null = await roleService.getById(id);

    if (!result) {
      return res.json(error('角色不存在'));
    }

    res.json(success(result));
  } catch (err) {
    logger.error('获取角色详情失败:', err);
    if (err instanceof Error) {
      return res.json(error(err.message));
    }
    res.json(error('获取角色详情失败'));
  }
};

export const createValidationRules = [
  body('name').notEmpty().withMessage('角色名称不能为空'),
  body('code').notEmpty().withMessage('角色编码不能为空'),
];

export const create = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.json(error(errors.array()[0].msg));
    }

    const data = req.body as RoleCreateRequest;
    const result: RoleItem = await roleService.create(data);
    res.json(success(result, '创建成功'));
  } catch (err) {
    logger.error('创建角色失败:', err);
    if (err instanceof Error) {
      return res.json(error(err.message));
    }
    res.json(error('创建角色失败'));
  }
};

export const updateValidationRules = [
  param('id').isInt({ min: 1 }).withMessage('角色ID必须是正整数'),
  body('name').optional().notEmpty().withMessage('角色名称不能为空'),
  body('code').optional().notEmpty().withMessage('角色编码不能为空'),
];

export const update = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.json(error(errors.array()[0].msg));
    }

    const id = Number(req.params.id);
    const data = req.body as RoleUpdateRequest;
    data.id = id;

    const result: RoleItem = await roleService.update(id, data);
    res.json(success(result, '更新成功'));
  } catch (err) {
    logger.error('更新角色失败:', err);
    if (err instanceof Error) {
      return res.json(error(err.message));
    }
    res.json(error('更新角色失败'));
  }
};

export const removeValidationRules = [
  param('id').isInt({ min: 1 }).withMessage('角色ID必须是正整数'),
];

export const remove = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.json(error(errors.array()[0].msg));
    }

    const id = Number(req.params.id);
    await roleService.remove(id);
    res.json(success(null, '删除成功'));
  } catch (err) {
    logger.error('删除角色失败:', err);
    if (err instanceof Error) {
      return res.json(error(err.message));
    }
    res.json(error('删除角色失败'));
  }
};

export const listAll = async (req: Request, res: Response) => {
  try {
    const result: RoleItem[] = await roleService.listAll();
    res.json(success(result));
  } catch (err) {
    logger.error('获取所有角色失败:', err);
    if (err instanceof Error) {
      return res.json(error(err.message));
    }
    res.json(error('获取所有角色失败'));
  }
};

export const getMenuIdsByRoleIdValidationRules = [
  param('id').isInt({ min: 1 }).withMessage('角色ID必须是正整数'),
];

export const getMenuIdsByRoleId = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.json(error(errors.array()[0].msg));
    }

    const roleId = Number(req.params.id);
    const result: number[] = await roleService.getMenuIdsByRoleId(roleId);
    res.json(success(result));
  } catch (err) {
    logger.error('获取角色菜单ID失败:', err);
    if (err instanceof Error) {
      return res.json(error(err.message));
    }
    res.json(error('获取角色菜单ID失败'));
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
  getMenuIdsByRoleIdValidationRules,
  getMenuIdsByRoleId,
};
