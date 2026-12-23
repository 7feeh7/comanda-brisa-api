import type { z } from 'zod';
import type {
    getPaymentMethodsReportQuerySchema,
    getPaymentMethodsReportResponseSchema,
} from './GetPaymentMethodsReportSchema';

export type IGetPaymentMethodsReportQueryDTO = z.infer<
    typeof getPaymentMethodsReportQuerySchema
>;
export type IGetPaymentMethodsReportResponseDTO = z.infer<
    typeof getPaymentMethodsReportResponseSchema
>;
