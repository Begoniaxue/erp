import type { Request, Response, NextFunction } from 'express';
import prisma from '../common/prisma.js';

export interface OperationLogOptions {
  module?: string;
  description?: string;
  type?: string;
}

export const operationLogMiddleware = (options: OperationLogOptions = {}) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const startTime = Date.now();
    const { module = '', description = '', type = 'OTHER' } = options;

    res.on('finish', async () => {
      try {
        const duration = Date.now() - startTime;
        const status = res.statusCode >= 400 ? 0 : 1;

        let params = '';
        try {
          params = JSON.stringify({
            query: { ...req.query },
            body: { ...req.body },
          });
        } catch {
          params = '参数解析失败';
        }

        const userAgent = req.headers['user-agent'] || '';

        const logData = {
          module,
          description,
          type,
          method: req.method,
          params,
          ip: req.ip,
          os: parseOS(userAgent),
          browser: parseBrowser(userAgent),
          operatorId: req.user?.id,
          operatorName: req.user?.nickname,
          status,
          costTime: duration,
          createTime: new Date(),
        };

        setImmediate(async () => {
          try {
            await prisma.operationLog.create({ data: logData });
          } catch (err) {
            console.error('Failed to save operation log:', err);
          }
        });
      } catch (err) {
        console.error('Operation log middleware error:', err);
      }
    });

    next();
  };
};

function parseOS(userAgent: string): string {
  if (/Windows NT 10/.test(userAgent)) return 'Windows 10/11';
  if (/Windows NT 6/.test(userAgent)) return 'Windows';
  if (/Mac OS X/.test(userAgent)) return 'Mac OS';
  if (/Linux/.test(userAgent)) return 'Linux';
  if (/Android/.test(userAgent)) return 'Android';
  if (/iOS|iPhone|iPad/.test(userAgent)) return 'iOS';
  return 'Unknown';
}

function parseBrowser(userAgent: string): string {
  if (/Edg\//.test(userAgent)) return 'Edge';
  if (/Chrome\//.test(userAgent)) return 'Chrome';
  if (/Firefox\//.test(userAgent)) return 'Firefox';
  if (/Safari\//.test(userAgent)) return 'Safari';
  return 'Unknown';
}

export default operationLogMiddleware;
