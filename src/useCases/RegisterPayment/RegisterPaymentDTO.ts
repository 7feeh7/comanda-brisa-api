import type { z } from 'zod';
import type {
    registerPaymentBodySchema,
    registerPaymentParamsSchema,
} from './RegisterPaymentSchema';

export type IRegisterPaymentRequestDTO = z.infer<
    typeof registerPaymentBodySchema
>;
export type IRegisterPaymentParamsDTO = z.infer<
    typeof registerPaymentParamsSchema
>;
