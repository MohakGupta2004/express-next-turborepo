import type { Request, Response } from 'express';

import { asyncHandler, ok } from '../../lib/http';
import { usersService } from './service';
import type { CreateUserInput, ListQuery, UpdateUserInput } from './types';

export const usersController = {
  list: asyncHandler(async (_req: Request, res: Response) => {
    const query = res.locals.query as ListQuery;
    const { items, ...meta } = await usersService.list(query);
    ok(res, items, 200, meta);
  }),

  get: asyncHandler(async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const user = await usersService.get(id);
    ok(res, user, 200);
  }),

  create: asyncHandler(async (req: Request, res: Response) => {
    const body = req.body as CreateUserInput;
    const result = await usersService.create(body);
    ok(res, result, 201);
  }),

  update: asyncHandler(async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const body = req.body as UpdateUserInput;
    const result = await usersService.update(id, body);
    ok(res, result, 200);
  }),

  remove: asyncHandler(async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    await usersService.remove(id);
    res.status(204).send();
  }),
};
