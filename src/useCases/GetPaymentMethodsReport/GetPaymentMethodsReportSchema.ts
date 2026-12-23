import { z } from 'zod';
import { PAYMENT_METHODS } from '@/entities/Payment';
import { reportPeriodQuerySchema } from '@/schemas/report';

export const getPaymentMethodsReportQuerySchema = reportPeriodQuerySchema;

export const getPaymentMethodsReportResponseSchema = z.array(
    z.object({
        method: z.enum(PAYMENT_METHODS),
        amount: z.number(),
        serviceFee: z.number(),
        total: z.number(),
        count: z.number(),
    }),
);
