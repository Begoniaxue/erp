import express from 'express';
import cors from 'cors';
import routes from './routes/index.js';
import { error } from './common/result.js';
import {
  BusinessException,
  UnauthorizedException,
  ForbiddenException,
  NotFoundException,
} from './common/error.js';
import logger from './common/logger.js';

const app = express();
const PORT = Number(process.env.SERVER_PORT) || 3000;

app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'timestamp', 'nonce', 'sign'],
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.use('/api', routes);

app.use((req: express.Request, res: express.Response) => {
  res.status(404).json(error(`请求路径 ${req.method} ${req.originalUrl} 不存在`, 404));
});

app.use((
  err: Error,
  req: express.Request,
  res: express.Response,
  next: express.NextFunction
) => {
  if (err instanceof BusinessException) {
    logger.warn(`Business exception: ${err.message}`, {
      url: req.originalUrl,
      method: req.method,
      code: err.code,
    });
    return res.status(err.code).json(error(err.message, err.code));
  }

  if (err instanceof UnauthorizedException) {
    logger.warn(`Unauthorized: ${err.message}`, {
      url: req.originalUrl,
      method: req.method,
      ip: req.ip,
    });
    return res.status(err.code).json(error(err.message, err.code));
  }

  if (err instanceof ForbiddenException) {
    logger.warn(`Forbidden: ${err.message}`, {
      url: req.originalUrl,
      method: req.method,
      user: req.user?.username,
    });
    return res.status(err.code).json(error(err.message, err.code));
  }

  if (err instanceof NotFoundException) {
    logger.warn(`Not found: ${err.message}`, {
      url: req.originalUrl,
      method: req.method,
    });
    return res.status(err.code).json(error(err.message, err.code));
  }

  logger.error(`Server error: ${err.message}`, {
    url: req.originalUrl,
    method: req.method,
    stack: err.stack,
  });

  res.status(500).json(error(
    process.env.NODE_ENV === 'production' ? '服务器内部错误' : err.message,
    500
  ));
});

app.listen(PORT, '0.0.0.0', () => {
  logger.info(`🚀 Server is running on http://localhost:${PORT}`);
  logger.info(`📡 API base path: http://localhost:${PORT}/api`);
  logger.info(`🔧 Environment: ${process.env.NODE_ENV || 'development'}`);
});

export default app;
