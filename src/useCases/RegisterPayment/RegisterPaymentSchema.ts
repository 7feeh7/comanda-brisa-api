import { z } from 'zod';
import { PAYMENT_METHODS } from '@/entities/Payment';
import { idParamsSchema, moneySchema, uuidSchema } from '@/schemas/fields';

export const registerPaymentParamsSchema = idParamsSchema;

export const registerPaymentBodySchema = z.object({
    id: uuidSchema.describe('Gerado pelo aplicativo; reenviar não duplica'),
    method: z.enum(PAYMENT_METHODS),
    amount: moneySchema.describe('Consumo pago, sem a taxa de serviço'),
    includeServiceFee: z.boolean(),
    amountReceived: moneySchema
        .nullish()
        .describe('Obrigatório em CASH; não aceito em PIX e CARD'),
});
