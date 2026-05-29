import { Router } from 'express';
import multer from 'multer';
import authMiddleware from '../middleware/auth.middleware.js';
import permissionMiddleware from '../middleware/permission.middleware.js';
import operationLogMiddleware from '../middleware/operation-log.middleware.js';
import employeeController from '../controllers/employee.controller.js';

const router = Router();

const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
});

router.use(authMiddleware);

router.get(
  '/',
  employeeController.listValidationRules,
  permissionMiddleware('system:employee:view'),
  employeeController.list
);

router.get(
  '/export',
  permissionMiddleware('system:employee:export'),
  employeeController.exportData
);

router.get(
  '/:id',
  employeeController.getByIdValidationRules,
  permissionMiddleware('system:employee:view'),
  employeeController.getById
);

router.get(
  '/:id/attachment',
  employeeController.getAttachmentsValidationRules,
  permissionMiddleware('system:employee:view'),
  employeeController.getAttachments
);

router.post(
  '/',
  employeeController.createValidationRules,
  permissionMiddleware('system:employee:add'),
  operationLogMiddleware({ module: '员工管理', description: '新增员工', type: 'INSERT' }),
  upload.array('files'),
  employeeController.create
);

router.post(
  '/import',
  permissionMiddleware('system:employee:import'),
  operationLogMiddleware({ module: '员工管理', description: '导入员工', type: 'IMPORT' }),
  upload.single('file'),
  employeeController.importData
);

router.put(
  '/:id',
  employeeController.updateValidationRules,
  permissionMiddleware('system:employee:edit'),
  operationLogMiddleware({ module: '员工管理', description: '修改员工', type: 'UPDATE' }),
  upload.array('files'),
  employeeController.update
);

router.delete(
  '/:id',
  employeeController.removeValidationRules,
  permissionMiddleware('system:employee:delete'),
  operationLogMiddleware({ module: '员工管理', description: '删除员工', type: 'DELETE' }),
  employeeController.remove
);

router.post(
  '/:id/attachment',
  employeeController.uploadAttachmentValidationRules,
  permissionMiddleware('system:employee:edit'),
  operationLogMiddleware({ module: '员工管理', description: '上传员工附件', type: 'UPDATE' }),
  upload.single('file'),
  employeeController.uploadAttachment
);

router.delete(
  '/:id/attachment/:attachmentId',
  employeeController.deleteAttachmentValidationRules,
  permissionMiddleware('system:employee:edit'),
  operationLogMiddleware({ module: '员工管理', description: '删除员工附件', type: 'DELETE' }),
  employeeController.deleteAttachment
);

export default router;
