import type { z } from 'zod';
import type {
    cancelOrderItemBodySchema,
    cancelOrderItemParamsSchema,
} from './CancelOrderItemSchema';

export type ICancelOrderItemRequestDTO = z.infer<
    typeof cancelOrderItemBodySchema
>;
export type ICancelOrderItemParamsDTO = z.infer<
    typeof cancelOrderItemParamsSchema
>;
