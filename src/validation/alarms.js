import { z } from 'zod';

const daysOfWeekSchema = z
  .array(z.number().int().min(0).max(6))
  .max(7)
  .refine((days) => new Set(days).size === days.length, {
    message: 'Days of the week must not contain duplicates.',
  });

const alarmFieldsSchema = z.object({
  label: z.string().trim().min(1).max(100),
  time_of_day: z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/, {
    message: 'Time must use 24-hour HH:mm format.',
  }),
  days_of_week: daysOfWeekSchema.optional(),
  timezone: z.string().trim().min(1).max(100).optional(),
  enabled: z.boolean().optional(),
}).strict();

export const createAlarmSchema = alarmFieldsSchema.extend({
  days_of_week: daysOfWeekSchema.default([]),
  timezone: z.string().trim().min(1).max(100).default('UTC'),
  enabled: z.boolean().default(true),
});

export const updateAlarmSchema = alarmFieldsSchema
  .partial()
  .refine((alarm) => Object.keys(alarm).length > 0, {
    message: 'At least one alarm field must be provided.',
  });
