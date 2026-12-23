import { z } from 'zod';
import { booleanQuerySchema, uuidSchema } from '@/schemas/fields';
import { productResponseSchema } from '@/schemas/product';

export const listProductsQuerySchema = z.object({
    categoryId: uuidSchema.optional(),
    active: booleanQuerySchema.optional(),
});

export const listProductsResponseSchema = z.array(productResponseSchema);
