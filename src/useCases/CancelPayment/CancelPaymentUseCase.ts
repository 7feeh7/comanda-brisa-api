import { NotFoundError } from '@/errors/NotFoundError';
import type { ITransactionProvider } from '@/providers/ITransactionProvider';
import type { IBillsRepository } from '@/repositories/IBillsRepository';
import type { IPaymentsRepository } from '@/repositories/IPaymentsRepository';
import { lockOpenBill } from '@/utils/lockOpenBill';
import type { ICancelPaymentParamsDTO } from './CancelPaymentDTO';

type CancelPaymentInput = ICancelPaymentParamsDTO & {
    employeeId: string;
    establishmentId: string;
};

export class CancelPaymentUseCase {
    constructor(
        private readonly billsRepository: IBillsRepository,
        private readonly paymentsRepository: IPaymentsRepository,
        private readonly transactionProvider: ITransactionProvider,
    ) {}

    async execute(input: CancelPaymentInput): Promise<void> {
        await this.transactionProvider.runInTransaction(() =>
            this.cancel(input),
        );
    }

    private async cancel({
        id,
        paymentId,
        employeeId,
        establishmentId,
    }: CancelPaymentInput): Promise<void> {
        const bill = await lockOpenBill(
            this.billsRepository,
            id,
            establishmentId,
        );
        const payment = await this.paymentsRepository.findById(
            paymentId,
            establishmentId,
        );

        if (payment?.billId !== bill.id) {
            throw new NotFoundError('Pagamento não encontrado');
        }

        if (payment.canceledAt) {
            return;
        }

        payment.cancel(employeeId, new Date());
        await this.paymentsRepository.saveCancellation(payment);
    }
}
