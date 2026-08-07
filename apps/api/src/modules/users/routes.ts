import { Router } from 'express';

import { validate } from '../../middleware/validate';
import { usersController } from './controller';
import { createUser, listQuery, updateUser, userId } from './schema';

export const userRoutes = Router();

userRoutes.get('/', validate({ query: listQuery }), usersController.list);
userRoutes.get('/:id', validate({ params: userId }), usersController.get);
userRoutes.post('/', validate({ body: createUser }), usersController.create);
userRoutes.patch('/:id', validate({ params: userId, body: updateUser }), usersController.update);
userRoutes.delete('/:id', validate({ params: userId }), usersController.remove);
