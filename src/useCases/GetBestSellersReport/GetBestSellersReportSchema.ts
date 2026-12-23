import { z } from 'zod';
import { reportPeriodQuerySchema } from '@/schemas/report';

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

export const getBestSellersReportQuerySchema = reportPeriodQuerySchema.extend({
    limit: z.coerce.number().int().min(1).max(MAX_LIMIT).default(DEFAULT_LIMIT),
});

export const getBestSellersReportResponseSchema = z.array(
    z.object({
        productName: z.string(),
        quantity: z.number(),
        revenue: z.number(),
    }),
);
