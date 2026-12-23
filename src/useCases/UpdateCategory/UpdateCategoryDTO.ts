import type { z } from 'zod';
import type {
    updateCategoryBodySchema,
    updateCategoryParamsSchema,
} from './UpdateCategorySchema';

export type IUpdateCategoryRequestDTO = z.infer<
    typeof updateCategoryBodySchema
>;
export type IUpdateCategoryParamsDTO = z.infer<
    typeof updateCategoryParamsSchema
>;
