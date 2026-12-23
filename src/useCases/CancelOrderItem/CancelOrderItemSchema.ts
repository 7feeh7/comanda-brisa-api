import { z } from 'zod';
import { idParamsSchema, textSchema } from '@/schemas/fields';

export const cancelOrderItemParamsSchema = idParamsSchema;

export const cancelOrderItemBodySchema = z.object({
    reason: textSchema(200, 3),
});
