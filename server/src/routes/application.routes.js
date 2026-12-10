import { Router } from 'express';
import {
  create,
  getOne,
  list,
  remove,
  update,
  updateStatus,
} from '../controllers/application.controller.js';
import { protect } from '../middleware/auth.js';
import { validate, validateQuery } from '../middleware/validate.js';
import {
  createApplicationSchema,
  listApplicationsQuerySchema,
  updateApplicationSchema,
  updateStatusSchema,
} from '../validators/application.validators.js';

const router = Router();

router.use(protect);

router
  .route('/')
  .get(validateQuery(listApplicationsQuerySchema), list)
  .post(validate(createApplicationSchema), create);

router.patch('/:id/status', validate(updateStatusSchema), updateStatus);

router.route('/:id').get(getOne).patch(validate(updateApplicationSchema), update).delete(remove);

export default router;
