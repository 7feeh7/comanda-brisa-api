import { z } from 'zod';
import { REVENUE_GROUPINGS } from '@/repositories/IReportsRepository';
import { reportPeriodQuerySchema } from '@/schemas/report';

const revenueSchema = z.object({
    amount: z.number(),
    serviceFee: z.number(),
    total: z.number(),
});

export const getRevenueReportQuerySchema = reportPeriodQuerySchema.extend({
    groupBy: z.enum(REVENUE_GROUPINGS).default('day'),
});

export const getRevenueReportResponseSchema = z.object({
    summary: revenueSchema.extend({
        closedBills: z.number(),
        averageTicket: z.number(),
    }),
    rows: z.array(revenueSchema.extend({ period: z.string() })),
});
