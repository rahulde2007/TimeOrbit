import { Router } from 'express';
import {
  createAlarm,
  deleteAlarm,
  getAlarm,
  listAlarms,
  updateAlarm,
} from '../controllers/alarms.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { idParamsSchema } from '../validation/common.js';
import { createAlarmSchema, updateAlarmSchema } from '../validation/alarms.js';

const router = Router();

router.use(requireAuth);
router.get('/', listAlarms);
router.post('/', validate(createAlarmSchema), createAlarm);
router.get('/:id', validate(idParamsSchema, 'params'), getAlarm);
router.patch(
  '/:id',
  validate(idParamsSchema, 'params'),
  validate(updateAlarmSchema),
  updateAlarm,
);
router.delete('/:id', validate(idParamsSchema, 'params'), deleteAlarm);

export default router;
