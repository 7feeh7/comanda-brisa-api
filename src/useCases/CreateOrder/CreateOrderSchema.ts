import { z } from 'zod';
import { textSchema, uuidSchema } from '@/schemas/fields';

export const createOrderBodySchema = z.object({
    id: uuidSchema.describe('Gerado pelo aplicativo; reenviar não duplica'),
    tableId: uuidSchema,
    items: z
        .array(
            z.object({
                productVariationId: uuidSchema,
                quantity: z.int().min(1).max(99),
                note: textSchema(200, 0).nullish(),
            }),
        )
        .min(1)
        .max(50),
});
