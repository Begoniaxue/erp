import type { Request, Response, NextFunction } from 'express';
import { BusinessException } from '../common/error.js';
import { get, set } from '../common/redis.js';
import { verifySign } from '@shared/utils/sign';

const FIVE_MINUTES = 5 * 60 * 1000;
const TEN_MINUTES = 10 * 60;

export const signMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { timestamp, nonce, sign } = req.headers;

    if (!timestamp || !nonce || !sign) {
      throw new BusinessException('缺少签名参数');
    }

    const timestampNum = Number(timestamp);
    if (isNaN(timestampNum)) {
      throw new BusinessException('无效的时间戳');
    }

    const now = Date.now();
    if (now - timestampNum > FIVE_MINUTES) {
      throw new BusinessException('请求已过期');
    }

    const nonceKey = `nonce:${nonce}`;
    const nonceExists = await get(nonceKey);
    if (nonceExists) {
      throw new BusinessException('重复的请求');
    }

    await set(nonceKey, '1', TEN_MINUTES);

    const appSecret = process.env.APP_SECRET || 'erp-app-secret';
    const params = {
      ...req.query,
      ...req.body,
      timestamp: String(timestamp),
      nonce: String(nonce),
    };

    const isValid = await verifySign(params, String(sign), appSecret);
    if (!isValid) {
      throw new BusinessException('签名验证失败');
    }

    next();
  } catch (err) {
    next(err);
  }
};

export default signMiddleware;
