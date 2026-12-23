import type { z } from 'zod';
import type {
    setCategoryActiveBodySchema,
    setCategoryActiveParamsSchema,
} from './SetCategoryActiveSchema';

export type ISetCategoryActiveRequestDTO = z.infer<
    typeof setCategoryActiveBodySchema
>;
export type ISetCategoryActiveParamsDTO = z.infer<
    typeof setCategoryActiveParamsSchema
>;
