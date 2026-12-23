import type { z } from 'zod';
import type {
    getRevenueReportQuerySchema,
    getRevenueReportResponseSchema,
} from './GetRevenueReportSchema';

export type IGetRevenueReportQueryDTO = z.infer<
    typeof getRevenueReportQuerySchema
>;
export type IGetRevenueReportResponseDTO = z.infer<
    typeof getRevenueReportResponseSchema
>;
