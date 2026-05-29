import { Router } from 'express';
import authRoutes from './auth.routes.js';
import userRoutes from './user.routes.js';
import roleRoutes from './role.routes.js';
import menuRoutes from './menu.routes.js';
import deptRoutes from './dept.routes.js';
import employeeRoutes from './employee.routes.js';
import logRoutes from './log.routes.js';
import loggerMiddleware from '../middleware/logger.middleware.js';

const router = Router();

router.use(loggerMiddleware);

router.use('/auth', authRoutes);
router.use('/user', userRoutes);
router.use('/role', roleRoutes);
router.use('/menu', menuRoutes);
router.use('/dept', deptRoutes);
router.use('/employee', employeeRoutes);
router.use('/log', logRoutes);

export default router;
