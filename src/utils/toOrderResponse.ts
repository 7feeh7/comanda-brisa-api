import type { OrderItem } from '@/entities/OrderItem';
import type { IBillOrder } from '@/repositories/IOrdersRepository';
import { calculateOrderStatus } from '@/rules/calculateOrderStatus';
import type { IOrderItemResponse, IOrderResponse } from '@/schemas/order';
import { centsToAmount } from './money';

export function toOrderItemResponse(item: OrderItem): IOrderItemResponse {
    return {
        id: item.id,
        productVariationId: item.productVariationId,
        productName: item.productName,
        variationName: item.variationName,
        unitPrice: centsToAmount(item.unitPriceCents),
        quantity: item.quantity,
        note: item.note,
        destination: item.destination,
        status: item.status,
        preparingAt: item.preparingAt?.toISOString() ?? null,
        readyAt: item.readyAt?.toISOString() ?? null,
        deliveredAt: item.deliveredAt?.toISOString() ?? null,
        canceledAt: item.canceledAt?.toISOString() ?? null,
        cancellationReason: item.cancellationReason,
    };
}

export function toOrderResponse(order: IBillOrder): IOrderResponse {
    return {
        id: order.id,
        createdAt: order.createdAt.toISOString(),
        waiter: order.waiter,
        status: calculateOrderStatus(order.items.map((item) => item.status)),
        items: order.items.map(toOrderItemResponse),
    };
}
