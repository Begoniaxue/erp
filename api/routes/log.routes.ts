import { Router } from 'express';
import authMiddleware from '../middleware/auth.middleware.js';
import permissionMiddleware from '../middleware/permission.middleware.js';
import operationLogMiddleware from '../middleware/operation-log.middleware.js';
import logController from '../controllers/log.controller.js';

const router = Router();

router.use(authMiddleware);

router.get(
  '/operation',
  logController.operationLogListValidationRules,
  permissionMiddleware('monitor:operation:view'),
  logController.operationLogList
);

router.get(
  '/operation/export',
  permissionMiddleware('monitor:operation:view'),
  logController.exportOperationLog
);

router.delete(
  '/operation',
  logController.deleteOperationLogValidationRules,
  permissionMiddleware('monitor:operation:view'),
  operationLogMiddleware({ module: '操作日志', description: '删除操作日志', type: 'DELETE' }),
  logController.deleteOperationLog
);

router.delete(
  '/operation/clean',
  permissionMiddleware('monitor:operation:view'),
  operationLogMiddleware({ module: '操作日志', description: '清空操作日志', type: 'CLEAN' }),
  logController.cleanOperationLog
);

router.get(
  '/login',
  logController.loginLogListValidationRules,
  permissionMiddleware('monitor:login:view'),
  logController.loginLogList
);

router.get(
  '/login/export',
  permissionMiddleware('monitor:login:view'),
  logController.exportLoginLog
);

router.delete(
  '/login',
  logController.deleteLoginLogValidationRules,
  permissionMiddleware('monitor:login:view'),
  operationLogMiddleware({ module: '登录日志', description: '删除登录日志', type: 'DELETE' }),
  logController.deleteLoginLog
);

router.delete(
  '/login/clean',
  permissionMiddleware('monitor:login:view'),
  operationLogMiddleware({ module: '登录日志', description: '清空登录日志', type: 'CLEAN' }),
  logController.cleanLoginLog
);

export default router;
