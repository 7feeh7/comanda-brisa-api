import type { BillStatus } from '@/entities/Bill';
import type { OrderItem, OrderItemStatus } from '@/entities/OrderItem';
import type { Destination } from '@/entities/Product';
import type { OrderItemTargetStatus } from '@/rules/resolveOrderItemTransition';

export interface IBillOrderItem {
    item: OrderItem;
    billId: string;
    billStatus: BillStatus;
}

export interface IQueuedOrderItem {
    item: OrderItem;
    orderId: string;
    billId: string;
    tableIdentifier: string;
    waiterName: string;
    canceledByName: string | null;
    createdAt: Date;
    updatedAt: Date;
}

export interface IOrderItemsFilter {
    statuses?: OrderItemStatus[];
    destinations?: Destination[];
    updatedSince?: Date;
    limit: number;
}

export interface IOrderItemStatusChange {
    id: string;
    establishmentId: string;
    from: OrderItemStatus;
    to: OrderItemTargetStatus;
    changedAt: Date;
    employeeId: string;
    cancellationReason?: string;
}

export interface IOrderItemsRepository {
    findById(
        id: string,
        establishmentId: string,
    ): Promise<IBillOrderItem | null>;
    findManyForUpdate(
        ids: string[],
        establishmentId: string,
    ): Promise<IBillOrderItem[]>;
    listByBill(billId: string, establishmentId: string): Promise<OrderItem[]>;
    listFromOpenBills(
        establishmentId: string,
        filter: IOrderItemsFilter,
    ): Promise<IQueuedOrderItem[]>;
    /** Devolve `false` quando o item já não está no status `from`. */
    changeStatus(change: IOrderItemStatusChange): Promise<boolean>;
}
