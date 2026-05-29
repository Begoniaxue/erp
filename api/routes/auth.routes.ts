import { Router } from 'express';
import authMiddleware from '../middleware/auth.middleware.js';
import signMiddleware from '../middleware/sign.middleware.js';
import permissionMiddleware from '../middleware/permission.middleware.js';
import operationLogMiddleware from '../middleware/operation-log.middleware.js';
import authController from '../controllers/auth.controller.js';

const router = Router();

router.get('/captcha', authController.getCaptcha);

router.post(
  '/login',
  authController.loginValidationRules,
  operationLogMiddleware({ module: '认证', description: '用户登录', type: 'LOGIN' }),
  authController.login
);

router.post(
  '/logout',
  authMiddleware,
  operationLogMiddleware({ module: '认证', description: '用户登出', type: 'LOGOUT' }),
  authController.logout
);

router.get(
  '/userinfo',
  authMiddleware,
  authController.getUserInfo
);

router.get(
  '/menu',
  authMiddleware,
  authController.getMenu
);

router.post(
  '/reset-password',
  authMiddleware,
  authController.resetPasswordValidationRules,
  operationLogMiddleware({ module: '认证', description: '重置密码', type: 'UPDATE' }),
  authController.resetPassword
);

router.post(
  '/heartbeat',
  authMiddleware,
  authController.heartbeat
);

router.get(
  '/online-users',
  authMiddleware,
  permissionMiddleware('monitor:online:view'),
  authController.getOnlineUsers
);

router.post(
  '/force-logout',
  authMiddleware,
  authController.forceLogoutValidationRules,
  permissionMiddleware('monitor:online:forceLogout'),
  operationLogMiddleware({ module: '在线用户', description: '强制下线', type: 'FORCE' }),
  authController.forceLogout
);

export default router;
