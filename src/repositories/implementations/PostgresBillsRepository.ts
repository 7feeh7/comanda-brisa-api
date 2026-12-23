import { Bill, type BillStatus } from '@/entities/Bill';
import { databaseTextToCents } from '@/utils/money';
import type {
    IBillDetails,
    IBillSummary,
    IBillsFilter,
    IBillsRepository,
} from '../IBillsRepository';
import { PostgresRepository } from './PostgresRepository';

interface IBillRow {
    id: string;
    establishment_id: string;
    table_id: string;
    waiter_id: string;
    status: BillStatus;
    opened_at: Date;
    closed_at: Date | null;
    closed_by_employee_id: string | null;
}

interface IBillDetailsRow extends IBillRow {
    table_identifier: string;
    waiter_name: string;
    closed_by_name: string | null;
}

interface IBillSummaryRow extends IBillDetailsRow {
    consumption: string;
    undelivered_items: string;
}

const MAX_LISTED_BILLS = 200;

function toBill(row: IBillRow): Bill {
    return new Bill(
        {
            establishmentId: row.establishment_id,
            tableId: row.table_id,
            waiterId: row.waiter_id,
            status: row.status,
            openedAt: row.opened_at,
            closedAt: row.closed_at,
            closedByEmployeeId: row.closed_by_employee_id,
        },
        row.id,
    );
}

function toBillDetails(row: IBillDetailsRow): IBillDetails {
    return {
        bill: toBill(row),
        table: { id: row.table_id, identifier: row.table_identifier },
        waiter: { id: row.waiter_id, name: row.waiter_name },
        closedBy:
            row.closed_by_employee_id && row.closed_by_name
                ? { id: row.closed_by_employee_id, name: row.closed_by_name }
                : null,
    };
}

export class PostgresBillsRepository
    extends PostgresRepository
    implements IBillsRepository
{
    async findByIdForUpdate(
        id: string,
        establishmentId: string,
    ): Promise<Bill | null> {
        const row = await this.bills
            .where({ id, establishment_id: establishmentId })
            .forUpdate()
            .first();

        return row ? toBill(row) : null;
    }

    async findOpenByTableForUpdate(
        tableId: string,
        establishmentId: string,
    ): Promise<Bill | null> {
        const row = await this.bills
            .where({
                table_id: tableId,
                establishment_id: establishmentId,
                status: 'OPEN',
            })
            .forUpdate()
            .first();

        return row ? toBill(row) : null;
    }

    async findDetails(
        id: string,
        establishmentId: string,
    ): Promise<IBillDetails | null> {
        const row: IBillDetailsRow | undefined = await this.detailsQuery(
            establishmentId,
        )
            .where('bills.id', id)
            .first();

        return row ? toBillDetails(row) : null;
    }

    async list(
        establishmentId: string,
        { status, tableId }: IBillsFilter,
    ): Promise<IBillSummary[]> {
        const query = this.detailsQuery(establishmentId)
            .joinRaw(`
                CROSS JOIN LATERAL (
                    SELECT
                        COALESCE(SUM(items.unit_price * items.quantity)
                            FILTER (WHERE items.status <> 'CANCELED'), 0) AS consumption,
                        COUNT(*) FILTER (
                            WHERE items.status IN ('PENDING', 'PREPARING', 'READY')
                        ) AS undelivered_items
                    FROM orders
                    JOIN order_items AS items ON items.order_id = orders.id
                    WHERE orders.bill_id = bills.id
                ) AS totals
            `)
            .select('totals.consumption', 'totals.undelivered_items')
            .where('bills.status', status)
            .orderBy([
                { column: 'bills.opened_at', order: 'desc' },
                { column: 'bills.id' },
            ])
            .limit(MAX_LISTED_BILLS);

        if (tableId) {
            query.where('bills.table_id', tableId);
        }

        const rows: IBillSummaryRow[] = await query;

        return rows.map((row) => ({
            ...toBillDetails(row),
            consumptionCents: databaseTextToCents(row.consumption),
            undeliveredItems: Number(row.undelivered_items),
        }));
    }

    async save(bill: Bill): Promise<void> {
        await this.bills.insert({
            id: bill.id,
            establishment_id: bill.establishmentId,
            table_id: bill.tableId,
            waiter_id: bill.waiterId,
            status: bill.status,
            opened_at: bill.openedAt,
        });
    }

    async update(bill: Bill): Promise<void> {
        await this.bills
            .where({ id: bill.id, establishment_id: bill.establishmentId })
            .update({
                status: bill.status,
                closed_at: bill.closedAt,
                closed_by_employee_id: bill.closedByEmployeeId,
            });
    }

    private get bills() {
        return this.connection<IBillRow>('bills');
    }

    private detailsQuery(establishmentId: string) {
        return this.connection('bills')
            .join('tables', 'tables.id', 'bills.table_id')
            .join('employees as waiters', 'waiters.id', 'bills.waiter_id')
            .leftJoin(
                'employees as closers',
                'closers.id',
                'bills.closed_by_employee_id',
            )
            .where('bills.establishment_id', establishmentId)
            .select(
                'bills.*',
                'tables.identifier as table_identifier',
                'waiters.name as waiter_name',
                'closers.name as closed_by_name',
            );
    }
}
