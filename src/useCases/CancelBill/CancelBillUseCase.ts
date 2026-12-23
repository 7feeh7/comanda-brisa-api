import { ConflictError } from '@/errors/ConflictError';
import type { ITransactionProvider } from '@/providers/ITransactionProvider';
import type { IBillsRepository } from '@/repositories/IBillsRepository';
import type { IOrderItemsRepository } from '@/repositories/IOrderItemsRepository';
import type { IPaymentsRepository } from '@/repositories/IPaymentsRepository';
import { lockOpenBill } from '@/utils/lockOpenBill';
import type { ICancelBillParamsDTO } from './CancelBillDTO';

type CancelBillInput = ICancelBillParamsDTO & {
    employeeId: string;
    establishmentId: string;
};

export class CancelBillUseCase {
    constructor(
        private readonly billsRepository: IBillsRepository,
        private readonly orderItemsRepository: IOrderItemsRepository,
        private readonly paymentsRepository: IPaymentsRepository,
        private readonly transactionProvider: ITransactionProvider,
    ) {}

    async execute(input: CancelBillInput): Promise<void> {
        await this.transactionProvider.runInTransaction(() =>
            this.cancel(input),
        );
    }

    private async cancel({
        id,
        employeeId,
        establishmentId,
    }: CancelBillInput): Promise<void> {
        const bill = await lockOpenBill(
            this.billsRepository,
            id,
            establishmentId,
        );
        const items = await this.orderItemsRepository.listByBill(
            id,
            establishmentId,
        );

        if (items.some((item) => item.status !== 'CANCELED')) {
            throw new ConflictError(
                'A comanda tem item não cancelado. Cancele os itens antes.',
            );
        }

        const payments = await this.paymentsRepository.listByBill(
            id,
            establishmentId,
        );

        if (payments.some(({ payment }) => payment.canceledAt === null)) {
            throw new ConflictError(
                'A comanda tem pagamento registrado. Cancele o pagamento antes.',
            );
        }

        bill.finish('CANCELED', employeeId, new Date());
        await this.billsRepository.update(bill);
    }
}
