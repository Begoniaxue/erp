import { Router } from 'express';
import authMiddleware from '../middleware/auth.middleware.js';
import permissionMiddleware from '../middleware/permission.middleware.js';
import operationLogMiddleware from '../middleware/operation-log.middleware.js';
import userController from '../controllers/user.controller.js';

const router = Router();

router.use(authMiddleware);

router.get(
  '/',
  userController.listValidationRules,
  permissionMiddleware('system:user:view'),
  userController.list
);

router.get(
  '/list',
  permissionMiddleware('system:user:view'),
  userController.listAll
);

router.get(
  '/:id',
  userController.getByIdValidationRules,
  permissionMiddleware('system:user:view'),
  userController.getById
);

router.post(
  '/',
  userController.createValidationRules,
  permissionMiddleware('system:user:add'),
  operationLogMiddleware({ module: '用户管理', description: '新增用户', type: 'INSERT' }),
  userController.create
);

router.put(
  '/:id',
  userController.updateValidationRules,
  permissionMiddleware('system:user:edit'),
  operationLogMiddleware({ module: '用户管理', description: '修改用户', type: 'UPDATE' }),
  userController.update
);

router.delete(
  '/:id',
  userController.removeValidationRules,
  permissionMiddleware('system:user:delete'),
  operationLogMiddleware({ module: '用户管理', description: '删除用户', type: 'DELETE' }),
  userController.remove
);

router.put(
  '/:id/status',
  userController.updateStatusValidationRules,
  permissionMiddleware('system:user:edit'),
  operationLogMiddleware({ module: '用户管理', description: '更新用户状态', type: 'UPDATE' }),
  userController.updateStatus
);

router.put(
  '/:id/password',
  userController.resetPasswordValidationRules,
  permissionMiddleware('system:user:edit'),
  operationLogMiddleware({ module: '用户管理', description: '重置用户密码', type: 'UPDATE' }),
  userController.resetPassword
);

export default router;
