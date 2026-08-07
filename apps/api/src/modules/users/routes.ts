import { Router } from 'express';

import { asyncHandler, ok } from '../../lib/http';
import { validate } from '../../middleware/validate';
import { type ListQuery, createUser, listQuery, updateUser, userId } from './schema';
import { usersService } from './service';

export const userRoutes = Router();

userRoutes.get(
  '/',
  validate({ query: listQuery }),
  asyncHandler(async (_req, res) => {
    const { items, ...meta } = await usersService.list(res.locals.query as ListQuery);
    ok(res, items, 200, meta);
  })
);

userRoutes.post(
  '/',
  validate({ body: createUser }),
  asyncHandler(async (req, res) => ok(res, await usersService.create(req.body), 201))
);

userRoutes.get(
  '/:id',
  validate({ params: userId }),
  asyncHandler(async (req, res) => ok(res, await usersService.get(Number(req.params.id))))
);

userRoutes.patch(
  '/:id',
  validate({ params: userId, body: updateUser }),
  asyncHandler(async (req, res) =>
    ok(res, await usersService.update(Number(req.params.id), req.body))
  )
);

userRoutes.delete(
  '/:id',
  validate({ params: userId }),
  asyncHandler(async (req, res) => {
    await usersService.remove(Number(req.params.id));
    res.status(204).send();
  })
);
