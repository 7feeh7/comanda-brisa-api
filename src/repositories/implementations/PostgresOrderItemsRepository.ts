import type { BillStatus } from '@/entities/Bill';
import type { OrderItem } from '@/entities/OrderItem';
import type {
    IBillOrderItem,
    IOrderItemStatusChange,
    IOrderItemsFilter,
    IOrderItemsRepository,
    IQueuedOrderItem,
} from '../IOrderItemsRepository';
import { type IOrderItemRow, toOrderItem } from './orderItemRow';
import { PostgresRepository } from './PostgresRepository';

interface IBillOrderItemRow extends IOrderItemRow {
    bill_id: string;
    bill_status: BillStatus;
}

interface IQueuedOrderItemRow extends IBillOrderItemRow {
    table_identifier: string;
    waiter_name: string;
    canceled_by_name: string | null;
}

function toBillOrderItem(row: IBillOrderItemRow): IBillOrderItem {
    return {
        item: toOrderItem(row),
        billId: row.bill_id,
        billStatus: row.bill_status,
    };
}

function toStatusColumns({
    to,
    changedAt,
    employeeId,
    cancellationReason,
}: IOrderItemStatusChange): Partial<IOrderItemRow> {
    switch (to) {
        case 'PREPARING':
            return { preparing_at: changedAt };
        case 'READY':
            return { ready_at: changedAt };
        case 'DELIVERED':
            return {
                delivered_at: changedAt,
                delivered_by_employee_id: employeeId,
            };
        case 'CANCELED':
            return {
                canceled_at: changedAt,
                canceled_by_employee_id: employeeId,
                cancellation_reason: cancellationReason,
            };
    }
}

export class PostgresOrderItemsRepository
    extends PostgresRepository
    implements IOrderItemsRepository
{
    async findById(
        id: string,
        establishmentId: string,
    ): Promise<IBillOrderItem | null> {
        const row: IBillOrderItemRow | undefined = await this.itemsWithBill(
            establishmentId,
        )
            .where('items.id', id)
            .first();

        return row ? toBillOrderItem(row) : null;
    }

    // A ordem fixa das travas evita impasse entre lotes com itens em comum.
    async findManyForUpdate(
        ids: string[],
        establishmentId: string,
    ): Promise<IBillOrderItem[]> {
        const rows: IBillOrderItemRow[] = await this.itemsWithBill(
            establishmentId,
        )
            .whereIn('items.id', ids)
            .orderBy('items.id')
            .forUpdate('items');

        return rows.map(toBillOrderItem);
    }

    async listByBill(
        billId: string,
        establishmentId: string,
    ): Promise<OrderItem[]> {
        const rows: IBillOrderItemRow[] = await this.itemsWithBill(
            establishmentId,
        ).where('orders.bill_id', billId);

        return rows.map(toOrderItem);
    }

    async listFromOpenBills(
        establishmentId: string,
        { statuses, destinations, updatedSince, limit }: IOrderItemsFilter,
    ): Promise<IQueuedOrderItem[]> {
        const query = this.itemsWithBill(establishmentId)
            .join('tables', 'tables.id', 'bills.table_id')
            .join('employees as waiters', 'waiters.id', 'orders.waiter_id')
            .leftJoin(
                'employees as cancelers',
                'cancelers.id',
                'items.canceled_by_employee_id',
            )
            .select(
                'tables.identifier as table_identifier',
                'waiters.name as waiter_name',
                'cancelers.name as canceled_by_name',
            )
            .where('bills.status', 'OPEN')
            .orderBy(['items.created_at', 'items.id'])
            .limit(limit);

        if (statuses) {
            query.whereIn('items.status', statuses);
        }

        if (destinations) {
            query.whereIn('items.destination', destinations);
        }

        if (updatedSince) {
            query.where('items.updated_at', '>', updatedSince);
        }

        const rows: IQueuedOrderItemRow[] = await query;

        return rows.map((row) => ({
            item: toOrderItem(row),
            orderId: row.order_id,
            billId: row.bill_id,
            tableIdentifier: row.table_identifier,
            waiterName: row.waiter_name,
            canceledByName: row.canceled_by_name,
            createdAt: row.created_at,
            updatedAt: row.updated_at,
        }));
    }

    async changeStatus(change: IOrderItemStatusChange): Promise<boolean> {
        const updatedRows = await this.connection<IOrderItemRow>('order_items')
            .where({
                id: change.id,
                establishment_id: change.establishmentId,
                status: change.from,
            })
            .update({ status: change.to, ...toStatusColumns(change) });

        return updatedRows > 0;
    }

    private itemsWithBill(establishmentId: string) {
        return this.connection('order_items as items')
            .join('orders', 'orders.id', 'items.order_id')
            .join('bills', 'bills.id', 'orders.bill_id')
            .where('items.establishment_id', establishmentId)
            .select(
                'items.*',
                'orders.bill_id as bill_id',
                'bills.status as bill_status',
            );
    }
}
