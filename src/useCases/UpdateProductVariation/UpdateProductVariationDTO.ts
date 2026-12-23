import type { z } from 'zod';
import type {
    updateProductVariationBodySchema,
    updateProductVariationParamsSchema,
} from './UpdateProductVariationSchema';

export type IUpdateProductVariationRequestDTO = z.infer<
    typeof updateProductVariationBodySchema
>;
export type IUpdateProductVariationParamsDTO = z.infer<
    typeof updateProductVariationParamsSchema
>;
