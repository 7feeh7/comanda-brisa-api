import type { z } from 'zod';
import type {
    setProductVariationActiveBodySchema,
    setProductVariationActiveParamsSchema,
} from './SetProductVariationActiveSchema';

export type ISetProductVariationActiveRequestDTO = z.infer<
    typeof setProductVariationActiveBodySchema
>;
export type ISetProductVariationActiveParamsDTO = z.infer<
    typeof setProductVariationActiveParamsSchema
>;
