import { z } from 'zod';
import { productBodySchema, variationBodySchema } from '@/schemas/product';

export const createProductBodySchema = productBodySchema.extend({
    variations: z.array(variationBodySchema).min(1).max(50),
});
