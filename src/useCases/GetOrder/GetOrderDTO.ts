import type { z } from 'zod';
import type {
    getOrderParamsSchema,
    getOrderResponseSchema,
} from './GetOrderSchema';

export type IGetOrderParamsDTO = z.infer<typeof getOrderParamsSchema>;
export type IGetOrderResponseDTO = z.infer<typeof getOrderResponseSchema>;
