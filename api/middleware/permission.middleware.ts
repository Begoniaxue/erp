import type { Request, Response, NextFunction } from 'express';
import { ForbiddenException } from '../common/error.js';

export const permissionMiddleware = (permissions: string | string[]) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = req.user;

      if (!user) {
        throw new ForbiddenException('用户未登录');
      }

      if (user.roles?.includes('admin') || user.roles?.includes('SUPER_ADMIN')) {
        return next();
      }

      const requiredPerms = Array.isArray(permissions) ? permissions : [permissions];

      const hasPermission = requiredPerms.some((perm) =>
        user.permissions?.includes(perm)
      );

      if (!hasPermission) {
        throw new ForbiddenException('无权限访问该接口');
      }

      next();
    } catch (err) {
      next(err);
    }
  };
};

export default permissionMiddleware;
