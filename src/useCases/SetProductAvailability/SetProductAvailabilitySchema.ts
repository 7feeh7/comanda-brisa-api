import { z } from 'zod';
import { idParamsSchema } from '@/schemas/fields';

export const setProductAvailabilityParamsSchema = idParamsSchema;

export const setProductAvailabilityBodySchema = z.object({
    available: z.boolean(),
});
