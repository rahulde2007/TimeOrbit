import { z } from 'zod';

export const preferencesSchema = z.object({
  timezone: z.string().trim().min(1).max(100),
  clock_format: z.enum(['12h', '24h']),
  theme: z.enum(['system', 'light', 'dark']),
}).strict();
