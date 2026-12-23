import { idParamsSchema, uuidSchema } from '@/schemas/fields';
import { variationBodySchema } from '@/schemas/product';

export const updateProductVariationParamsSchema = idParamsSchema.extend({
    variationId: uuidSchema,
});

export const updateProductVariationBodySchema = variationBodySchema;
