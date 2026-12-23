import { z } from 'zod';
import { ORDER_ITEM_STATUSES } from '@/entities/OrderItem';
import { DESTINATIONS } from '@/entities/Product';
import { ORDER_STATUSES } from '@/rules/calculateOrderStatus';
import { employeeReferenceSchema } from './fields';

export const orderItemResponseSchema = z.object({
    id: z.string(),
    productVariationId: z.string(),
    productName: z.string(),
    variationName: z.string(),
    unitPrice: z.number(),
    quantity: z.number(),
    note: z.string().nullable(),
    destination: z.enum(DESTINATIONS),
    status: z.enum(ORDER_ITEM_STATUSES),
    preparingAt: z.string().nullable(),
    readyAt: z.string().nullable(),
    deliveredAt: z.string().nullable(),
    canceledAt: z.string().nullable(),
    cancellationReason: z.string().nullable(),
});

export const orderResponseSchema = z.object({
    id: z.string(),
    createdAt: z.string(),
    waiter: employeeReferenceSchema,
    status: z.enum(ORDER_STATUSES),
    items: z.array(orderItemResponseSchema),
});

export type IOrderItemResponse = z.infer<typeof orderItemResponseSchema>;
export type IOrderResponse = z.infer<typeof orderResponseSchema>;
