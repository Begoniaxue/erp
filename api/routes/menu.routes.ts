import { Router } from 'express';
import authMiddleware from '../middleware/auth.middleware.js';
import permissionMiddleware from '../middleware/permission.middleware.js';
import operationLogMiddleware from '../middleware/operation-log.middleware.js';
import menuController from '../controllers/menu.controller.js';

const router = Router();

router.use(authMiddleware);

router.get(
  '/',
  menuController.listValidationRules,
  permissionMiddleware('system:menu:view'),
  menuController.list
);

router.get(
  '/:id',
  menuController.getByIdValidationRules,
  permissionMiddleware('system:menu:view'),
  menuController.getById
);

router.post(
  '/',
  menuController.createValidationRules,
  permissionMiddleware('system:menu:add'),
  operationLogMiddleware({ module: '菜单管理', description: '新增菜单', type: 'INSERT' }),
  menuController.create
);

router.put(
  '/:id',
  menuController.updateValidationRules,
  permissionMiddleware('system:menu:edit'),
  operationLogMiddleware({ module: '菜单管理', description: '修改菜单', type: 'UPDATE' }),
  menuController.update
);

router.delete(
  '/:id',
  menuController.removeValidationRules,
  permissionMiddleware('system:menu:delete'),
  operationLogMiddleware({ module: '菜单管理', description: '删除菜单', type: 'DELETE' }),
  menuController.remove
);

export default router;
