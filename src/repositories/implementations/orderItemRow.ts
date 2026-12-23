import { OrderItem, type OrderItemStatus } from '@/entities/OrderItem';
import type { Destination } from '@/entities/Product';
import { databaseTextToCents } from '@/utils/money';

export interface IOrderItemRow {
    id: string;
    establishment_id: string;
    order_id: string;
    product_variation_id: string;
    product_name: string;
    variation_name: string;
    unit_price: string;
    quantity: number;
    note: string | null;
    destination: Destination;
    status: OrderItemStatus;
    preparing_at: Date | null;
    ready_at: Date | null;
    delivered_at: Date | null;
    delivered_by_employee_id: string | null;
    canceled_at: Date | null;
    cancellation_reason: string | null;
    canceled_by_employee_id: string | null;
    created_at: Date;
    updated_at: Date;
}

export function toOrderItem(row: IOrderItemRow): OrderItem {
    return new OrderItem(
        {
            productVariationId: row.product_variation_id,
            productName: row.product_name,
            variationName: row.variation_name,
            unitPriceCents: databaseTextToCents(row.unit_price),
            quantity: row.quantity,
            note: row.note,
            destination: row.destination,
            status: row.status,
            preparingAt: row.preparing_at,
            readyAt: row.ready_at,
            deliveredAt: row.delivered_at,
            canceledAt: row.canceled_at,
            cancellationReason: row.cancellation_reason,
        },
        row.id,
    );
}
