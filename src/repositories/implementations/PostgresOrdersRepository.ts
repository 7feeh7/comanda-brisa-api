import type { Order } from '@/entities/Order';
import { centsToDatabaseText } from '@/utils/money';
import type {
    IBillOrder,
    IOrderDetails,
    IOrdersRepository,
} from '../IOrdersRepository';
import { type IOrderItemRow, toOrderItem } from './orderItemRow';
import { PostgresRepository } from './PostgresRepository';
import { rejectDuplicate } from './rejectDuplicate';

interface IOrderRow {
    id: string;
    establishment_id: string;
    bill_id: string;
    waiter_id: string;
}

interface IOrderDetailsRow extends IOrderRow {
    created_at: Date;
    waiter_name: string;
    table_id: string;
    table_identifier: string;
}

const DUPLICATE_ORDER =
    'Não foi possível registrar o pedido: identificador já utilizado';

export class PostgresOrdersRepository
    extends PostgresRepository
    implements IOrdersRepository
{
    async exists(id: string, establishmentId: string): Promise<boolean> {
        const row = await this.connection<IOrderRow>('orders')
            .where({ id, establishment_id: establishmentId })
            .first('id');

        return row !== undefined;
    }

    async findDetails(
        id: string,
        establishmentId: string,
    ): Promise<IOrderDetails | null> {
        const rows: IOrderDetailsRow[] = await this.detailsQuery(
            establishmentId,
        ).where('orders.id', id);
        const [details] = await this.withItems(rows, establishmentId);

        return details ?? null;
    }

    async listByBill(
        billId: string,
        establishmentId: string,
    ): Promise<IBillOrder[]> {
        const rows: IOrderDetailsRow[] = await this.detailsQuery(
            establishmentId,
        )
            .where('orders.bill_id', billId)
            .orderBy(['orders.created_at', 'orders.id']);

        return this.withItems(rows, establishmentId);
    }

    async save(order: Order): Promise<void> {
        await rejectDuplicate(
            this.connection<IOrderRow>('orders').insert({
                id: order.id,
                establishment_id: order.establishmentId,
                bill_id: order.billId,
                waiter_id: order.waiterId,
            }),
            DUPLICATE_ORDER,
        );
        await this.connection<IOrderItemRow>('order_items').insert(
            order.items.map((item) => ({
                id: item.id,
                establishment_id: order.establishmentId,
                order_id: order.id,
                product_variation_id: item.productVariationId,
                product_name: item.productName,
                variation_name: item.variationName,
                unit_price: centsToDatabaseText(item.unitPriceCents),
                quantity: item.quantity,
                note: item.note,
                destination: item.destination,
                status: item.status,
            })),
        );
    }

    private detailsQuery(establishmentId: string) {
        return this.connection('orders')
            .join('bills', 'bills.id', 'orders.bill_id')
            .join('tables', 'tables.id', 'bills.table_id')
            .join('employees as waiters', 'waiters.id', 'orders.waiter_id')
            .where('orders.establishment_id', establishmentId)
            .select(
                'orders.*',
                'waiters.name as waiter_name',
                'tables.id as table_id',
                'tables.identifier as table_identifier',
            );
    }

    private async withItems(
        rows: IOrderDetailsRow[],
        establishmentId: string,
    ): Promise<IOrderDetails[]> {
        const itemRows = await this.connection<IOrderItemRow>('order_items')
            .where({ establishment_id: establishmentId })
            .whereIn(
                'order_id',
                rows.map((row) => row.id),
            )
            .orderBy(['product_name', 'variation_name', 'id']);
        const itemsByOrder = Map.groupBy(itemRows, (item) => item.order_id);

        return rows.map((row) => ({
            id: row.id,
            billId: row.bill_id,
            createdAt: row.created_at,
            waiter: { id: row.waiter_id, name: row.waiter_name },
            table: { id: row.table_id, identifier: row.table_identifier },
            items: (itemsByOrder.get(row.id) ?? []).map(toOrderItem),
        }));
    }
}
