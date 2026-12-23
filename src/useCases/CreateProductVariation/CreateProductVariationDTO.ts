import type { z } from 'zod';
import type {
    createProductVariationBodySchema,
    createProductVariationParamsSchema,
} from './CreateProductVariationSchema';

export type ICreateProductVariationRequestDTO = z.infer<
    typeof createProductVariationBodySchema
>;
export type ICreateProductVariationParamsDTO = z.infer<
    typeof createProductVariationParamsSchema
>;
