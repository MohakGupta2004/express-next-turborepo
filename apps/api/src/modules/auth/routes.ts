import { Router } from 'express';

import { authMiddleware } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { authController } from './controller';
import {
  changePasswordSchema,
  loginSchema,
  logoutSchema,
  refreshSchema,
  registerSchema,
} from './schema';

export const authRoutes = Router();

authRoutes.post('/register', validate({ body: registerSchema }), authController.register);
authRoutes.post('/login', validate({ body: loginSchema }), authController.login);
authRoutes.post('/refresh', validate({ body: refreshSchema }), authController.refresh);
authRoutes.post('/logout', validate({ body: logoutSchema }), authController.logout);

authRoutes.get('/me', authMiddleware, authController.getMe);
authRoutes.post(
  '/change-password',
  authMiddleware,
  validate({ body: changePasswordSchema }),
  authController.changePassword
);
