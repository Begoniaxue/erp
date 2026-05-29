import { Router } from 'express';
import authMiddleware from '../middleware/auth.middleware.js';
import permissionMiddleware from '../middleware/permission.middleware.js';
import operationLogMiddleware from '../middleware/operation-log.middleware.js';
import deptController from '../controllers/dept.controller.js';

const router = Router();

router.use(authMiddleware);

router.get(
  '/',
  deptController.listValidationRules,
  permissionMiddleware('system:dept:view'),
  deptController.list
);

router.get(
  '/list',
  permissionMiddleware('system:dept:view'),
  deptController.listAll
);

router.get(
  '/:id',
  deptController.getByIdValidationRules,
  permissionMiddleware('system:dept:view'),
  deptController.getById
);

router.post(
  '/',
  deptController.createValidationRules,
  permissionMiddleware('system:dept:add'),
  operationLogMiddleware({ module: '部门管理', description: '新增部门', type: 'INSERT' }),
  deptController.create
);

router.put(
  '/:id',
  deptController.updateValidationRules,
  permissionMiddleware('system:dept:edit'),
  operationLogMiddleware({ module: '部门管理', description: '修改部门', type: 'UPDATE' }),
  deptController.update
);

router.delete(
  '/:id',
  deptController.removeValidationRules,
  permissionMiddleware('system:dept:disable'),
  operationLogMiddleware({ module: '部门管理', description: '删除部门', type: 'DELETE' }),
  deptController.remove
);

export default router;
