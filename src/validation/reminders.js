import { z } from 'zod';

const reminderFieldsSchema = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().max(2000).optional(),
  remind_at: z.string().datetime({ offset: true }),
  completed: z.boolean().optional(),
}).strict();

export const createReminderSchema = reminderFieldsSchema.extend({
  description: z.string().trim().max(2000).default(''),
  completed: z.boolean().default(false),
});

export const updateReminderSchema = reminderFieldsSchema
  .partial()
  .refine((reminder) => Object.keys(reminder).length > 0, {
    message: 'At least one reminder field must be provided.',
  });
