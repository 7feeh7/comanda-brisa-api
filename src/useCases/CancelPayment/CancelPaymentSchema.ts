import { idParamsSchema, uuidSchema } from '@/schemas/fields';

export const cancelPaymentParamsSchema = idParamsSchema.extend({
    paymentId: uuidSchema,
});
