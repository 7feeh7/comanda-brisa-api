import type { OrderItemStatus } from '@/entities/OrderItem';

export const ORDER_STATUSES = [
    'PENDING',
    'IN_PROGRESS',
    'READY',
    'DELIVERED',
    'CANCELED',
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export function calculateOrderStatus(
    itemStatuses: OrderItemStatus[],
): OrderStatus {
    const activeStatuses = itemStatuses.filter(
        (status) => status !== 'CANCELED',
    );

    if (activeStatuses.length === 0) {
        return 'CANCELED';
    }

    if (activeStatuses.every((status) => status === 'DELIVERED')) {
        return 'DELIVERED';
    }

    if (activeStatuses.every((status) => status === 'PENDING')) {
        return 'PENDING';
    }

    if (
        activeStatuses.every(
            (status) => status === 'READY' || status === 'DELIVERED',
        )
    ) {
        return 'READY';
    }

    return 'IN_PROGRESS';
}
