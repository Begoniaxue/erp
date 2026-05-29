import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { UnauthorizedException } from '../common/error.js';
import { get } from '../common/redis.js';
import type { UserInfo } from '@shared/types';

export interface JwtPayload {
  userId: number;
  username: string;
  tokenId: string;
  exp: number;
}

export const authMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('未提供认证Token');
    }

    const token = authHeader.split(' ')[1];

    const secret = process.env.JWT_SECRET || 'erp-secret-key';
    const decoded = jwt.verify(token, secret) as JwtPayload;

    const tokenKey = `token:${decoded.tokenId}`;
    const tokenExists = await get(tokenKey);

    if (!tokenExists) {
      throw new UnauthorizedException('Token已失效，请重新登录');
    }

    const userKey = `user:${decoded.userId}`;
    const userStr = await get(userKey);

    if (!userStr) {
      throw new UnauthorizedException('用户信息不存在，请重新登录');
    }

    const userInfo = JSON.parse(userStr) as UserInfo;
    req.user = {
      ...userInfo,
      id: decoded.userId,
      tokenId: decoded.tokenId,
    };

    next();
  } catch (err) {
    if (err instanceof jwt.TokenExpiredError) {
      next(new UnauthorizedException('Token已过期，请重新登录'));
    } else if (err instanceof jwt.JsonWebTokenError) {
      next(new UnauthorizedException('无效的Token'));
    } else {
      next(err);
    }
  }
};

export default authMiddleware;
