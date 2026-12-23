import { activeBodySchema, idParamsSchema, uuidSchema } from '@/schemas/fields';

export const setProductVariationActiveParamsSchema = idParamsSchema.extend({
    variationId: uuidSchema,
});

export const setProductVariationActiveBodySchema = activeBodySchema;
