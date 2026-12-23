import type { z } from 'zod';
import type {
    getBestSellersReportQuerySchema,
    getBestSellersReportResponseSchema,
} from './GetBestSellersReportSchema';

export type IGetBestSellersReportQueryDTO = z.infer<
    typeof getBestSellersReportQuerySchema
>;
export type IGetBestSellersReportResponseDTO = z.infer<
    typeof getBestSellersReportResponseSchema
>;
