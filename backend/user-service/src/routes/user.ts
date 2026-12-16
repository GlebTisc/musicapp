import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import * as userController from '../controllers/userController';
import { authorize } from 'src/middleware/authorize';
import { validate } from 'src/middleware/validate';
import { GetUserParamsSchema, GetUserByIdSchema, CreateUserSchema, UpdateUserSchema } from 'src/utils/schemas';

const router = Router();

router.get('/me', authenticate, userController.me)
router.post('/logout', userController.logout)
router.get('/get', authenticate, authorize('admin'), validate.query(GetUserParamsSchema), userController.get)
router.get('/getOne/:id', authenticate, authorize('admin'), validate.params(GetUserByIdSchema), userController.getOne)
router.post('/create', authenticate, authorize('admin'), validate.body(CreateUserSchema), userController.create)
router.patch(
    '/update/:id',
    authenticate,
    authorize('admin'),
    validate.params(GetUserByIdSchema),
    validate.body(UpdateUserSchema),
    userController.update
)
router.post('/:id/soft-delete', authenticate, authorize('admin'), validate.params(GetUserByIdSchema), userController.softDelete);
router.post('/:id/restore', authenticate, authorize('admin'), validate.params(GetUserByIdSchema), userController.restore);
router.delete('/:id/hard-delete', authenticate, authorize('admin'), validate.params(GetUserByIdSchema), userController.hardDelete);

export default router;