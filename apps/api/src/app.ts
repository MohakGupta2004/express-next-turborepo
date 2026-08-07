import compression from 'compression';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { type Express } from 'express';
import { rateLimit } from 'express-rate-limit';
import helmet from 'helmet';

import { env } from './config/env';
import { httpLogger } from './lib/logger';
import { authMiddleware } from './middleware/auth';
import { errorHandler, notFound } from './middleware/error';
import { authRoutes } from './modules/auth/routes';
import { healthRoutes } from './modules/health/routes';
import { userRoutes } from './modules/users/routes';

export function createApp(): Express {
  const app = express();

  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use(helmet());
  app.use(cors({ origin: corsOrigin(), credentials: true }));
  app.use(compression());
  app.use(httpLogger);
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));
  app.use(cookieParser());

  const api = express.Router();

  app.use('/api', api);
  api.use('/health', healthRoutes);

  api.use(rateLimiter);
  api.use('/auth', authRoutes);
  api.use('/users', authMiddleware, userRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

const rateLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MINUTES * 60 * 1000,
  limit: env.RATE_LIMIT_MAX,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { success: false, error: { code: 'RATE_LIMITED', message: 'Too many requests' } },
});

function corsOrigin(): true | string[] {
  const origins = env.CORS_ORIGINS.split(',').map((o) => o.trim());
  return origins.includes('*') ? true : origins;
}
