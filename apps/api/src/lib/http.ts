import type { RequestHandler, Response } from 'express';

export function asyncHandler(handler: RequestHandler): RequestHandler {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}

export function ok<T>(res: Response, data: T, status = 200, meta?: object): Response {
  return res.status(status).json({ success: true, data, ...(meta && { meta }) });
}
