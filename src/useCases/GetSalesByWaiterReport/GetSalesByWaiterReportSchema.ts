import { z } from 'zod';
import { reportPeriodQuerySchema } from '@/schemas/report';

export const getSalesByWaiterReportQuerySchema = reportPeriodQuerySchema;

export const getSalesByWaiterReportResponseSchema = z.array(
    z.object({
        waiterId: z.string(),
        waiterName: z.string(),
        amount: z.number(),
        serviceFee: z.number(),
        billsCount: z.number(),
    }),
);
