import { Router } from 'express';
import {
  createReminder,
  deleteReminder,
  getReminder,
  listReminders,
  updateReminder,
} from '../controllers/reminders.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { idParamsSchema } from '../validation/common.js';
import {
  createReminderSchema,
  updateReminderSchema,
} from '../validation/reminders.js';

const router = Router();

router.use(requireAuth);
router.get('/', listReminders);
router.post('/', validate(createReminderSchema), createReminder);
router.get('/:id', validate(idParamsSchema, 'params'), getReminder);
router.patch(
  '/:id',
  validate(idParamsSchema, 'params'),
  validate(updateReminderSchema),
  updateReminder,
);
router.delete('/:id', validate(idParamsSchema, 'params'), deleteReminder);

export default router;
