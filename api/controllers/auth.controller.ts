import { Request, Response } from 'express';
import { body, validationResult } from 'express-validator';
import { success, error } from '../common/result.js';
import logger from '../common/logger.js';
import authService from '../services/auth.service.js';
import type {
  LoginRequest,
  LoginResponse,
  UserInfo,
  MenuTreeItem,
  OnlineUserItem,
} from '@shared/types';

export const loginValidationRules = [
  body('username').notEmpty().withMessage('用户名不能为空'),
  body('password').notEmpty().withMessage('密码不能为空'),
];

export const login = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.json(error(errors.array()[0].msg));
    }

    const { username, password, captcha, uuid } = req.body as LoginRequest;
    const ip = req.ip;
    const userAgent = req.headers['user-agent'];

    const result: LoginResponse = await authService.login(
      username, password, captcha, uuid, ip, userAgent);
    res.json(success(result, '登录成功'));
  } catch (err) {
    logger.error('登录失败:', err);
    if (err instanceof Error) {
      return res.json(error(err.message));
    }
    res.json(error('登录失败'));
  }
};

export const logout = async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.split(' ')[1] || '';

    await authService.logout(token);
    res.json(success(null, '登出成功'));
  } catch (err) {
    logger.error('登出失败:', err);
    if (err instanceof Error) {
      return res.json(error(err.message));
    }
    res.json(error('登出失败'));
  }
};

export const getCaptcha = async (req: Request, res: Response) => {
  try {
    const result = await authService.generateCaptcha();
    res.json(success(result));
  } catch (err) {
    logger.error('获取验证码失败:', err);
    if (err instanceof Error) {
      return res.json(error(err.message));
    }
    res.json(error('获取验证码失败'));
  }
};

export const getUserInfo = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.json(error('用户未登录'));
    }

    const result: UserInfo = await authService.getUserInfo(userId);
    res.json(success(result));
  } catch (err) {
    logger.error('获取用户信息失败:', err);
    if (err instanceof Error) {
      return res.json(error(err.message));
    }
    res.json(error('获取用户信息失败'));
  }
};

export const getMenu = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.json(error('用户未登录'));
    }

    const result: MenuTreeItem[] = await authService.getUserMenus(userId);
    res.json(success(result));
  } catch (err) {
    logger.error('获取用户菜单失败:', err);
    if (err instanceof Error) {
      return res.json(error(err.message));
    }
    res.json(error('获取用户菜单失败'));
  }
};

export const resetPasswordValidationRules = [
  body('oldPassword').notEmpty().withMessage('原密码不能为空'),
  body('newPassword').notEmpty().withMessage('新密码不能为空'),
];

export const resetPassword = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.json(error(errors.array()[0].msg));
    }

    const userId = req.user?.id;
    if (!userId) {
      return res.json(error('用户未登录'));
    }

    const { oldPassword, newPassword } = req.body;
    await authService.resetPassword(userId, oldPassword, newPassword);
    res.json(success(null, '密码重置成功'));
  } catch (err) {
    logger.error('重置密码失败:', err);
    if (err instanceof Error) {
      return res.json(error(err.message));
    }
    res.json(error('重置密码失败'));
  }
};

export const heartbeat = async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.split(' ')[1] || '';

    await authService.heartbeat(token);
    res.json(success(null, '心跳正常'));
  } catch (err) {
    logger.error('心跳失败:', err);
    if (err instanceof Error) {
      return res.json(error(err.message));
    }
    res.json(error('心跳失败'));
  }
};

export const getOnlineUsers = async (req: Request, res: Response) => {
  try {
    const result: OnlineUserItem[] = await authService.getOnlineUsers();
    res.json(success(result));
  } catch (err) {
    logger.error('获取在线用户失败:', err);
    if (err instanceof Error) {
      return res.json(error(err.message));
    }
    res.json(error('获取在线用户失败'));
  }
};

export const forceLogoutValidationRules = [
  body('tokenId').notEmpty().withMessage('tokenId不能为空'),
];

export const forceLogout = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.json(error(errors.array()[0].msg));
    }

    const { tokenId } = req.body;
    await authService.forceLogout(tokenId);
    res.json(success(null, '强制下线成功'));
  } catch (err) {
    logger.error('强制下线失败:', err);
    if (err instanceof Error) {
      return res.json(error(err.message));
    }
    res.json(error('强制下线失败'));
  }
};

export default {
  loginValidationRules,
  login,
  logout,
  getCaptcha,
  getUserInfo,
  getMenu,
  resetPasswordValidationRules,
  resetPassword,
  heartbeat,
  getOnlineUsers,
  forceLogoutValidationRules,
  forceLogout,
};
