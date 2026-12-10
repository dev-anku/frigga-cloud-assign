import { z } from 'zod';

export const activityQuerySchema = z.object({
  weeks: z.coerce
    .number({ message: 'weeks must be a number' })
    .int('weeks must be an integer')
    .min(1, 'weeks must be at least 1')
    .max(26, 'weeks must be at most 26')
    .default(8),
});
