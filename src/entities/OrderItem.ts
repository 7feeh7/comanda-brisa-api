import { randomUUID } from 'node:crypto';
import type { Destination } from './Product';

export const ORDER_ITEM_STATUSES = [
    'PENDING',
    'PREPARING',
    'READY',
    'DELIVERED',
    'CANCELED',
] as const;
export type OrderItemStatus = (typeof ORDER_ITEM_STATUSES)[number];

export interface IOrderItemProps {
    productVariationId: string;
    productName: string;
    variationName: string;
    unitPriceCents: number;
    quantity: number;
    note: string | null;
    destination: Destination;
    status?: OrderItemStatus;
    preparingAt?: Date | null;
    readyAt?: Date | null;
    deliveredAt?: Date | null;
    canceledAt?: Date | null;
    cancellationReason?: string | null;
}

export class OrderItem {
    readonly id: string;
    readonly productVariationId: string;
    readonly productName: string;
    readonly variationName: string;
    readonly unitPriceCents: number;
    readonly quantity: number;
    readonly note: string | null;
    readonly destination: Destination;
    readonly status: OrderItemStatus;
    readonly preparingAt: Date | null;
    readonly readyAt: Date | null;
    readonly deliveredAt: Date | null;
    readonly canceledAt: Date | null;
    readonly cancellationReason: string | null;

    constructor(props: IOrderItemProps, id: string = randomUUID()) {
        this.id = id;
        this.productVariationId = props.productVariationId;
        this.productName = props.productName;
        this.variationName = props.variationName;
        this.unitPriceCents = props.unitPriceCents;
        this.quantity = props.quantity;
        this.note = props.note;
        this.destination = props.destination;
        this.status = props.status ?? 'PENDING';
        this.preparingAt = props.preparingAt ?? null;
        this.readyAt = props.readyAt ?? null;
        this.deliveredAt = props.deliveredAt ?? null;
        this.canceledAt = props.canceledAt ?? null;
        this.cancellationReason = props.cancellationReason ?? null;
    }
}
