import type { OrderItem } from '@/entities/OrderItem';
import { ConflictError } from '@/errors/ConflictError';
import type { ITransactionProvider } from '@/providers/ITransactionProvider';
import type { IBillsRepository } from '@/repositories/IBillsRepository';
import type { IOrderItemsRepository } from '@/repositories/IOrderItemsRepository';
import type { IPaymentsRepository } from '@/repositories/IPaymentsRepository';
import {
    calculateBillBalance,
    type IBillBalance,
} from '@/rules/calculateBillAmounts';
import { lockOpenBill } from '@/utils/lockOpenBill';
import { centsToAmount } from '@/utils/money';
import type { ICloseBillParamsDTO } from './CloseBillDTO';

type CloseBillInput = ICloseBillParamsDTO & {
    employeeId: string;
    establishmentId: string;
};

function isUndelivered({ status }: OrderItem): boolean {
    return status !== 'DELIVERED' && status !== 'CANCELED';
}

function ensureCanClose(
    items: OrderItem[],
    { consumptionCents, remainingCents }: IBillBalance,
): void {
    const undelivered = items.filter(isUndelivered);

    if (undelivered.length > 0) {
        const names = [...new Set(undelivered.map((item) => item.productName))];

        throw new ConflictError(`Há item não entregue: ${names.join(', ')}`);
    }

    if (consumptionCents === 0) {
        throw new ConflictError(
            'A comanda não tem consumo. Cancele a comanda em vez de fechar.',
        );
    }

    if (remainingCents !== 0) {
        const remaining = centsToAmount(remainingCents)
            .toFixed(2)
            .replace('.', ',');

        throw new ConflictError(`Falta pagar R$ ${remaining} da comanda`);
    }
}

export class CloseBillUseCase {
    constructor(
        private readonly billsRepository: IBillsRepository,
        private readonly orderItemsRepository: IOrderItemsRepository,
        private readonly paymentsRepository: IPaymentsRepository,
        private readonly transactionProvider: ITransactionProvider,
    ) {}

    async execute(input: CloseBillInput): Promise<void> {
        await this.transactionProvider.runInTransaction(() =>
            this.close(input),
        );
    }

    private async close({
        id,
        employeeId,
        establishmentId,
    }: CloseBillInput): Promise<void> {
        const bill = await lockOpenBill(
            this.billsRepository,
            id,
            establishmentId,
        );
        const items = await this.orderItemsRepository.listByBill(
            id,
            establishmentId,
        );
        const payments = await this.paymentsRepository.listByBill(
            id,
            establishmentId,
        );

        ensureCanClose(
            items,
            calculateBillBalance({
                items,
                payments: payments.map(({ payment }) => payment),
            }),
        );

        bill.finish('CLOSED', employeeId, new Date());
        await this.billsRepository.update(bill);
    }
}
