import type { z } from 'zod';
import type { deliverOrderItemsBodySchema } from './DeliverOrderItemsSchema';

export type IDeliverOrderItemsRequestDTO = z.infer<
    typeof deliverOrderItemsBodySchema
>;
