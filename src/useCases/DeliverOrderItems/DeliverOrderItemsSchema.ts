import { z } from 'zod';
import { uuidSchema } from '@/schemas/fields';

export const deliverOrderItemsBodySchema = z.object({
    ids: z.array(uuidSchema).min(1).max(50),
});
