import type { z } from 'zod';
import type {
    listOrderItemsQuerySchema,
    listOrderItemsResponseSchema,
} from './ListOrderItemsSchema';

export type IListOrderItemsQueryDTO = z.infer<typeof listOrderItemsQuerySchema>;
export type IListOrderItemsResponseDTO = z.infer<
    typeof listOrderItemsResponseSchema
>;
