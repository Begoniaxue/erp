import type { Request, Response, NextFunction } from 'express';
import logger from '../common/logger.js';

export const loggerMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const startTime = Date.now();
  const { method, originalUrl, ip, query, body } = req;

  const params = {
    query: { ...query },
    body: { ...body },
  };

  if (params.body?.password) {
    params.body.password = '***';
  }
  if (params.body?.oldPassword) {
    params.body.oldPassword = '***';
  }
  if (params.body?.newPassword) {
    params.body.newPassword = '***';
  }

  res.on('finish', () => {
    const duration = Date.now() - startTime;
    const statusCode = res.statusCode;
    const userAgent = req.headers['user-agent'] || '';

    const logData = {
      method,
      url: originalUrl,
      ip,
      userAgent,
      params,
      statusCode,
      duration: `${duration}ms`,
    };

    if (statusCode >= 500) {
      logger.error(`Request failed: ${JSON.stringify(logData)}`);
    } else if (statusCode >= 400) {
      logger.warn(`Request warning: ${JSON.stringify(logData)}`);
    } else {
      logger.info(`Request: ${JSON.stringify(logData)}`);
    }
  });

  next();
};

export default loggerMiddleware;
