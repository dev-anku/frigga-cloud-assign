import { Router } from 'express';
import { activity, followUps, summary } from '../controllers/dashboard.controller.js';
import { protect } from '../middleware/auth.js';
import { validateQuery } from '../middleware/validate.js';
import { activityQuerySchema } from '../validators/dashboard.validators.js';

const router = Router();

router.use(protect);

router.get('/summary', summary);
router.get('/activity', validateQuery(activityQuerySchema), activity);
router.get('/followups', followUps);

export default router;
