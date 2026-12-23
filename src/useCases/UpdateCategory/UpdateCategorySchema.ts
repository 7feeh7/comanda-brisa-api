import { z } from 'zod';
import { idParamsSchema, textSchema } from '@/schemas/fields';

const MAX_SORT_ORDER = 1_000_000;

export const updateCategoryParamsSchema = idParamsSchema;

export const updateCategoryBodySchema = z.object({
    name: textSchema(60),
    sortOrder: z
        .int()
        .min(0)
        .max(MAX_SORT_ORDER)
        .optional()
        .describe('Sem valor, a ordem atual é mantida'),
});
