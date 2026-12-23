import type { PaymentMethod } from '@/entities/Payment';
import {
    type IReportPeriod,
    REPORT_TIME_ZONE,
} from '@/rules/resolveReportPeriod';
import { databaseTextToCents } from '@/utils/money';
import type {
    IBestSellerRow,
    IClosedBillsTotal,
    IPaymentMethodRow,
    IReportsRepository,
    IRevenueRow,
    IWaiterSalesRow,
    RevenueGrouping,
} from '../IReportsRepository';
import { PostgresRepository } from './PostgresRepository';

const PERIOD_FORMATS: Record<RevenueGrouping, string> = {
    day: 'YYYY-MM-DD',
    month: 'YYYY-MM',
};

export class PostgresReportsRepository
    extends PostgresRepository
    implements IReportsRepository
{
    async revenueByPeriod(
        establishmentId: string,
        period: IReportPeriod,
        groupBy: RevenueGrouping,
    ): Promise<IRevenueRow[]> {
        const rows: { period: string; amount: string; service_fee: string }[] =
            await this.paymentsReceived(establishmentId, period)
                .select(
                    this.connection.raw(
                        'to_char(payments.paid_at AT TIME ZONE ?, ?) AS period',
                        [REPORT_TIME_ZONE, PERIOD_FORMATS[groupBy]],
                    ),
                )
                .sum({
                    amount: 'payments.amount',
                    service_fee: 'payments.service_fee',
                })
                .groupByRaw('1')
                .orderByRaw('1');

        return rows.map((row) => ({
            period: row.period,
            amountCents: databaseTextToCents(row.amount),
            serviceFeeCents: databaseTextToCents(row.service_fee),
        }));
    }

    async closedBillsTotal(
        establishmentId: string,
        period: IReportPeriod,
    ): Promise<IClosedBillsTotal> {
        const [row]: { closed_bills: string; amount: string }[] =
            await this.connection('bills')
                .leftJoin('payments', (join) =>
                    join
                        .on('payments.bill_id', 'bills.id')
                        .andOnNull('payments.canceled_at'),
                )
                .where({
                    'bills.establishment_id': establishmentId,
                    'bills.status': 'CLOSED',
                })
                .where('bills.closed_at', '>=', period.start)
                .where('bills.closed_at', '<', period.endExclusive)
                .select(
                    this.connection.raw(
                        'COUNT(DISTINCT bills.id) AS closed_bills',
                    ),
                    this.connection.raw(
                        'COALESCE(SUM(payments.amount), 0) AS amount',
                    ),
                );

        return {
            closedBills: Number(row.closed_bills),
            amountCents: databaseTextToCents(row.amount),
        };
    }

    async paymentMethods(
        establishmentId: string,
        period: IReportPeriod,
    ): Promise<IPaymentMethodRow[]> {
        const rows: {
            method: PaymentMethod;
            amount: string;
            service_fee: string;
            count: string;
        }[] = await this.paymentsReceived(establishmentId, period)
            .select(
                'payments.method',
                this.connection.raw('SUM(payments.amount) AS amount'),
                this.connection.raw('SUM(payments.service_fee) AS service_fee'),
                this.connection.raw('COUNT(*) AS count'),
            )
            .groupBy('payments.method')
            .orderBy('payments.method');

        return rows.map((row) => ({
            method: row.method,
            amountCents: databaseTextToCents(row.amount),
            serviceFeeCents: databaseTextToCents(row.service_fee),
            count: Number(row.count),
        }));
    }

    async bestSellers(
        establishmentId: string,
        period: IReportPeriod,
        limit: number,
    ): Promise<IBestSellerRow[]> {
        const rows: {
            product_name: string;
            quantity: string;
            revenue: string;
        }[] = await this.connection('order_items')
            .where({ establishment_id: establishmentId })
            .whereNot({ status: 'CANCELED' })
            .where('created_at', '>=', period.start)
            .where('created_at', '<', period.endExclusive)
            .select(
                'product_name',
                this.connection.raw('SUM(quantity) AS quantity'),
                this.connection.raw('SUM(unit_price * quantity) AS revenue'),
            )
            .groupBy('product_name')
            .orderByRaw('SUM(quantity) DESC, product_name')
            .limit(limit);

        return rows.map((row) => ({
            productName: row.product_name,
            quantity: Number(row.quantity),
            revenueCents: databaseTextToCents(row.revenue),
        }));
    }

    async salesByWaiter(
        establishmentId: string,
        period: IReportPeriod,
    ): Promise<IWaiterSalesRow[]> {
        const rows: {
            waiter_id: string;
            waiter_name: string;
            amount: string;
            service_fee: string;
            bills_count: string;
        }[] = await this.paymentsReceived(establishmentId, period)
            .join('bills', 'bills.id', 'payments.bill_id')
            .join('employees as waiters', 'waiters.id', 'bills.waiter_id')
            .where('bills.status', 'CLOSED')
            .select('waiters.id as waiter_id', 'waiters.name as waiter_name')
            .sum({
                amount: 'payments.amount',
                service_fee: 'payments.service_fee',
            })
            .countDistinct({ bills_count: 'bills.id' })
            .groupBy('waiters.id', 'waiters.name')
            .orderByRaw('SUM(payments.amount) DESC, waiters.name');

        return rows.map((row) => ({
            waiterId: row.waiter_id,
            waiterName: row.waiter_name,
            amountCents: databaseTextToCents(row.amount),
            serviceFeeCents: databaseTextToCents(row.service_fee),
            billsCount: Number(row.bills_count),
        }));
    }

    private paymentsReceived(establishmentId: string, period: IReportPeriod) {
        return this.connection('payments')
            .where('payments.establishment_id', establishmentId)
            .whereNull('payments.canceled_at')
            .where('payments.paid_at', '>=', period.start)
            .where('payments.paid_at', '<', period.endExclusive);
    }
}
