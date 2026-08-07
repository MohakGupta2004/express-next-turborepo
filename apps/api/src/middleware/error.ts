import type { ErrorRequestHandler, RequestHandler } from 'express';

import { isProduction } from '../config/env';
import { AppError } from '../errors';

export const notFound: RequestHandler = (req, res) => {
  res.status(404).json({
    success: false,
    error: { code: 'NOT_FOUND', message: `Route ${req.method} ${req.originalUrl} not found` },
  });
};

const prismaErrors: Record<string, { status: number; code: string; message: string }> = {
  P2002: { status: 409, code: 'CONFLICT', message: 'A record with this value already exists' },
  P2025: { status: 404, code: 'NOT_FOUND', message: 'Record not found' },
  P2003: {
    status: 409,
    code: 'FOREIGN_KEY_VIOLATION',
    message: 'Related record constraint failed',
  },
};

export const errorHandler: ErrorRequestHandler = (err, req, res, _next) => {
  let status = 500;
  let error: { code: string; message: string; details?: unknown } = {
    code: 'INTERNAL_SERVER_ERROR',
    message: 'Something went wrong',
  };

  if (err instanceof AppError) {
    status = err.statusCode;
    error = { code: err.code, message: err.message, details: err.details };
  } else if (err?.code && prismaErrors[err.code]) {
    const mapped = prismaErrors[err.code]!;
    status = mapped.status;
    error = { code: mapped.code, message: mapped.message };
  } else if (err instanceof SyntaxError && 'body' in err) {
    status = 400;
    error = { code: 'INVALID_JSON', message: 'Malformed JSON in request body' };
  }

  if (status >= 500) {
    req.log?.error({ err }, 'Unhandled error');
    if (isProduction) error = { code: 'INTERNAL_SERVER_ERROR', message: 'Something went wrong' };
  }

  res.status(status).json({ success: false, error, requestId: req.id });
};
