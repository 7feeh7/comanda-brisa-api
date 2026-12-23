import { Payment, type PaymentMethod } from '@/entities/Payment';
import { centsToDatabaseText, databaseTextToCents } from '@/utils/money';
import type {
    IPaymentDetails,
    IPaymentsRepository,
} from '../IPaymentsRepository';
import { PostgresRepository } from './PostgresRepository';
import { rejectDuplicate } from './rejectDuplicate';

interface IPaymentRow {
    id: string;
    establishment_id: string;
    bill_id: string;
    method: PaymentMethod;
    amount: string;
    service_fee: string;
    amount_received: string | null;
    change_amount: string | null;
    paid_at: Date;
    received_by_employee_id: string;
    canceled_at: Date | null;
    canceled_by_employee_id: string | null;
}

interface IPaymentDetailsRow extends IPaymentRow {
    received_by_name: string;
    canceled_by_name: string | null;
}

const DUPLICATE_PAYMENT =
    'Não foi possível registrar o pagamento: identificador já utilizado';

function toOptionalCents(text: string | null): number | null {
    return text === null ? null : databaseTextToCents(text);
}

function toOptionalText(cents: number | null): string | null {
    return cents === null ? null : centsToDatabaseText(cents);
}

function toPayment(row: IPaymentRow): Payment {
    return new Payment({
        id: row.id,
        establishmentId: row.establishment_id,
        billId: row.bill_id,
        method: row.method,
        amountCents: databaseTextToCents(row.amount),
        serviceFeeCents: databaseTextToCents(row.service_fee),
        amountReceivedCents: toOptionalCents(row.amount_received),
        changeAmountCents: toOptionalCents(row.change_amount),
        paidAt: row.paid_at,
        receivedByEmployeeId: row.received_by_employee_id,
        canceledAt: row.canceled_at,
        canceledByEmployeeId: row.canceled_by_employee_id,
    });
}

export class PostgresPaymentsRepository
    extends PostgresRepository
    implements IPaymentsRepository
{
    async findById(
        id: string,
        establishmentId: string,
    ): Promise<Payment | null> {
        const row = await this.payments
            .where({ id, establishment_id: establishmentId })
            .first();

        return row ? toPayment(row) : null;
    }

    async listByBill(
        billId: string,
        establishmentId: string,
    ): Promise<IPaymentDetails[]> {
        const rows: IPaymentDetailsRow[] = await this.connection('payments')
            .join(
                'employees as receivers',
                'receivers.id',
                'payments.received_by_employee_id',
            )
            .leftJoin(
                'employees as cancelers',
                'cancelers.id',
                'payments.canceled_by_employee_id',
            )
            .where({
                'payments.bill_id': billId,
                'payments.establishment_id': establishmentId,
            })
            .orderBy(['payments.paid_at', 'payments.id'])
            .select(
                'payments.*',
                'receivers.name as received_by_name',
                'cancelers.name as canceled_by_name',
            );

        return rows.map((row) => ({
            payment: toPayment(row),
            receivedBy: {
                id: row.received_by_employee_id,
                name: row.received_by_name,
            },
            canceledBy:
                row.canceled_by_employee_id && row.canceled_by_name
                    ? {
                          id: row.canceled_by_employee_id,
                          name: row.canceled_by_name,
                      }
                    : null,
        }));
    }

    async save(payment: Payment): Promise<void> {
        await rejectDuplicate(
            this.payments.insert({
                id: payment.id,
                establishment_id: payment.establishmentId,
                bill_id: payment.billId,
                method: payment.method,
                amount: centsToDatabaseText(payment.amountCents),
                service_fee: centsToDatabaseText(payment.serviceFeeCents),
                amount_received: toOptionalText(payment.amountReceivedCents),
                change_amount: toOptionalText(payment.changeAmountCents),
                paid_at: payment.paidAt,
                received_by_employee_id: payment.receivedByEmployeeId,
            }),
            DUPLICATE_PAYMENT,
        );
    }

    async saveCancellation(payment: Payment): Promise<void> {
        await this.payments
            .where({
                id: payment.id,
                establishment_id: payment.establishmentId,
            })
            .update({
                canceled_at: payment.canceledAt,
                canceled_by_employee_id: payment.canceledByEmployeeId,
            });
    }

    private get payments() {
        return this.connection<IPaymentRow>('payments');
    }
}
