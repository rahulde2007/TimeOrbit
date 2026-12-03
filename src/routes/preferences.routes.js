import { Router } from 'express';
import {
  getPreferences,
  putPreferences,
} from '../controllers/preferences.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { preferencesSchema } from '../validation/preferences.js';

const router = Router();

router.use(requireAuth);
router.get('/', getPreferences);
router.put('/', validate(preferencesSchema), putPreferences);

export default router;
