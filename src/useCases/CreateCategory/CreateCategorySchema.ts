import { z } from 'zod';
import { textSchema } from '@/schemas/fields';

const MAX_SORT_ORDER = 1_000_000;

export const createCategoryBodySchema = z.object({
    name: textSchema(60),
    sortOrder: z.int().min(0).max(MAX_SORT_ORDER).optional(),
});
