import type { NextFunction, Request, Response } from 'express';

import { UnauthorizedError } from '../errors';
import { authService } from '../modules/auth/service';

export function authMiddleware(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  let token: string | undefined;

  if (authHeader?.startsWith('Bearer ')) {
    token = authHeader.slice('Bearer '.length).trim();
  } else if (req.cookies?.accessToken) {
    token = req.cookies.accessToken;
  }

  if (!token) {
    next(new UnauthorizedError('Authentication required'));
    return;
  }

  try {
    const { userId, role } = authService.verifyAccessToken(token);
    res.locals.userId = userId;
    res.locals.userRole = role;
    next();
  } catch {
    next(new UnauthorizedError('Invalid or expired access token'));
  }
}
