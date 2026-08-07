import type { Request, Response } from 'express';

import { isProduction } from '../../config/env';
import { asyncHandler, ok } from '../../lib/http';
import { authService } from './service';
import type { ChangePasswordInput, LoginInput, RegisterInput } from './types';

function setAuthCookies(res: Response, accessToken: string, refreshToken: string) {
  res.cookie('accessToken', accessToken, {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax',
    path: '/',
    maxAge: 15 * 60 * 1000,
  });

  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax',
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

function clearAuthCookies(res: Response) {
  res.cookie('accessToken', '', {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });

  res.cookie('refreshToken', '', {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
}

export const authController = {
  register: asyncHandler(async (req: Request, res: Response) => {
    const input = req.body as RegisterInput;
    const result = await authService.register(input);
    setAuthCookies(res, result.accessToken, result.refreshToken);
    ok(res, result, 201);
  }),

  login: asyncHandler(async (req: Request, res: Response) => {
    const input = req.body as LoginInput;
    const result = await authService.login(input);
    setAuthCookies(res, result.accessToken, result.refreshToken);
    ok(res, result, 200);
  }),

  refresh: asyncHandler(async (req: Request, res: Response) => {
    const refreshToken = req.cookies?.refreshToken || req.body?.refreshToken;
    const result = await authService.refresh(refreshToken);
    setAuthCookies(res, result.accessToken, result.refreshToken);
    ok(res, { accessToken: result.accessToken }, 200);
  }),

  logout: asyncHandler(async (req: Request, res: Response) => {
    const refreshToken = req.cookies?.refreshToken || req.body?.refreshToken;
    await authService.logout(refreshToken, res.locals.userId as number | undefined);
    clearAuthCookies(res);
    ok(res, { message: 'Logged out successfully' }, 200);
  }),

  getMe: asyncHandler(async (_req: Request, res: Response) => {
    const userId = res.locals.userId as number;
    const user = await authService.getMe(userId);
    ok(res, user, 200);
  }),

  changePassword: asyncHandler(async (req: Request, res: Response) => {
    const userId = res.locals.userId as number;
    const input = req.body as ChangePasswordInput;
    const result = await authService.changePassword(userId, input);
    clearAuthCookies(res);
    ok(res, result, 200);
  }),
};
