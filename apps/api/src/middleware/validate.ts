import type { RequestHandler } from 'express';
import { type ZodType, z } from 'zod';

import { ValidationError } from '../errors';

interface Schemas {
  body?: ZodType;
  query?: ZodType;
  params?: ZodType;
}

export function validate(schemas: Schemas): RequestHandler {
  return (req, res, next) => {
    if (schemas.params) {
      const result = schemas.params.safeParse(req.params);
      if (!result.success) return next(toError(result.error));
      req.params = result.data as typeof req.params;
    }
    if (schemas.query) {
      const result = schemas.query.safeParse(req.query);
      if (!result.success) return next(toError(result.error));
      res.locals.query = result.data;
    }
    if (schemas.body) {
      const result = schemas.body.safeParse(req.body);
      if (!result.success) return next(toError(result.error));
      req.body = result.data;
    }
    next();
  };
}

function toError(error: z.ZodError): ValidationError {
  return new ValidationError('Request validation failed', z.treeifyError(error));
}
