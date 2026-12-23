import { z } from 'zod';
import { idParamsSchema, tableReferenceSchema } from '@/schemas/fields';
import { orderResponseSchema } from '@/schemas/order';

export const getOrderParamsSchema = idParamsSchema;

export const getOrderResponseSchema = orderResponseSchema.extend({
    billId: z.string(),
    table: tableReferenceSchema,
});
