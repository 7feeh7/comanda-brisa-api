import type { z } from 'zod';
import type {
    getSalesByWaiterReportQuerySchema,
    getSalesByWaiterReportResponseSchema,
} from './GetSalesByWaiterReportSchema';

export type IGetSalesByWaiterReportQueryDTO = z.infer<
    typeof getSalesByWaiterReportQuerySchema
>;
export type IGetSalesByWaiterReportResponseDTO = z.infer<
    typeof getSalesByWaiterReportResponseSchema
>;
