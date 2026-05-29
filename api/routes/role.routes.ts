import { Router } from 'express';
import authMiddleware from '../middleware/auth.middleware.js';
import permissionMiddleware from '../middleware/permission.middleware.js';
import operationLogMiddleware from '../middleware/operation-log.middleware.js';
import roleController from '../controllers/role.controller.js';

const router = Router();

router.use(authMiddleware);

router.get(
  '/',
  roleController.listValidationRules,
  permissionMiddleware('system:role:view'),
  roleController.list
);

router.get(
  '/list',
  permissionMiddleware('system:role:view'),
  roleController.listAll
);

router.get(
  '/:id',
  roleController.getByIdValidationRules,
  permissionMiddleware('system:role:view'),
  roleController.getById
);

router.get(
  '/:id/menu-ids',
  roleController.getMenuIdsByRoleIdValidationRules,
  permissionMiddleware('system:role:view'),
  roleController.getMenuIdsByRoleId
);

router.post(
  '/',
  roleController.createValidationRules,
  permissionMiddleware('system:role:add'),
  operationLogMiddleware({ module: '角色管理', description: '新增角色', type: 'INSERT' }),
  roleController.create
);

router.put(
  '/:id',
  roleController.updateValidationRules,
  permissionMiddleware('system:role:edit'),
  operationLogMiddleware({ module: '角色管理', description: '修改角色', type: 'UPDATE' }),
  roleController.update
);

router.delete(
  '/:id',
  roleController.removeValidationRules,
  permissionMiddleware('system:role:delete'),
  operationLogMiddleware({ module: '角色管理', description: '删除角色', type: 'DELETE' }),
  roleController.remove
);

export default router;
