import type { Bill } from '@/entities/Bill';
import { Payment, type PaymentMethod } from '@/entities/Payment';
import { ConflictError } from '@/errors/ConflictError';
import { NotFoundError } from '@/errors/NotFoundError';
import { ValidationError } from '@/errors/ValidationError';
import type { ITransactionProvider } from '@/providers/ITransactionProvider';
import type { IBillsRepository } from '@/repositories/IBillsRepository';
import type { IEstablishmentsRepository } from '@/repositories/IEstablishmentsRepository';
import type { IOrderItemsRepository } from '@/repositories/IOrderItemsRepository';
import type { IPaymentsRepository } from '@/repositories/IPaymentsRepository';
import {
    calculateBillBalance,
    calculateServiceFee,
} from '@/rules/calculateBillAmounts';
import { ensureOpenBill, lockBill } from '@/utils/lockOpenBill';
import { amountToCents } from '@/utils/money';
import type { IRegisterPaymentRequestDTO } from './RegisterPaymentDTO';

type RegisterPaymentInput = IRegisterPaymentRequestDTO & {
    billId: string;
    employeeId: string;
    establishmentId: string;
};

interface ICashAmounts {
    amountReceivedCents: number | null;
    changeAmountCents: number | null;
}

function calculateCashAmounts(
    method: PaymentMethod,
    totalCents: number,
    amountReceived: number | null | undefined,
): ICashAmounts {
    const wasInformed = amountReceived !== null && amountReceived !== undefined;

    if (method !== 'CASH') {
        if (wasInformed) {
            throw new ValidationError(
                'O valor recebido só é aceito em pagamento em dinheiro',
            );
        }

        return { amountReceivedCents: null, changeAmountCents: null };
    }

    if (!wasInformed) {
        throw new ValidationError(
            'Informe o valor recebido no pagamento em dinheiro',
        );
    }

    const amountReceivedCents = amountToCents(amountReceived);

    if (amountReceivedCents < totalCents) {
        throw new ValidationError(
            'O valor recebido é menor que o total com a taxa de serviço',
        );
    }

    return {
        amountReceivedCents,
        changeAmountCents: amountReceivedCents - totalCents,
    };
}

export class RegisterPaymentUseCase {
    constructor(
        private readonly billsRepository: IBillsRepository,
        private readonly orderItemsRepository: IOrderItemsRepository,
        private readonly paymentsRepository: IPaymentsRepository,
        private readonly establishmentsRepository: IEstablishmentsRepository,
        private readonly transactionProvider: ITransactionProvider,
    ) {}

    async execute(input: RegisterPaymentInput): Promise<{ created: boolean }> {
        return this.transactionProvider.runInTransaction(() =>
            this.register(input),
        );
    }

    private async register(
        input: RegisterPaymentInput,
    ): Promise<{ created: boolean }> {
        const { billId, establishmentId } = input;
        const bill = await lockBill(
            this.billsRepository,
            billId,
            establishmentId,
        );

        if (await this.isAlreadyRegistered(input)) {
            return { created: false };
        }

        ensureOpenBill(bill);
        await this.paymentsRepository.save(await this.toPayment(input, bill));

        return { created: true };
    }

    private async isAlreadyRegistered({
        id,
        billId,
        establishmentId,
    }: RegisterPaymentInput): Promise<boolean> {
        const existing = await this.paymentsRepository.findById(
            id,
            establishmentId,
        );

        if (existing && existing.billId !== billId) {
            throw new ConflictError(
                'Esse identificador de pagamento já foi usado em outra comanda',
            );
        }

        return existing !== null;
    }

    private async toPayment(
        input: RegisterPaymentInput,
        bill: Bill,
    ): Promise<Payment> {
        const amountCents = amountToCents(input.amount);

        await this.ensureWithinRemaining(amountCents, bill);

        const serviceFeeCents = input.includeServiceFee
            ? await this.serviceFeeOf(amountCents, bill.establishmentId)
            : 0;

        return new Payment({
            id: input.id,
            establishmentId: bill.establishmentId,
            billId: bill.id,
            method: input.method,
            amountCents,
            serviceFeeCents,
            ...calculateCashAmounts(
                input.method,
                amountCents + serviceFeeCents,
                input.amountReceived,
            ),
            paidAt: new Date(),
            receivedByEmployeeId: input.employeeId,
        });
    }

    private async ensureWithinRemaining(
        amountCents: number,
        bill: Bill,
    ): Promise<void> {
        const items = await this.orderItemsRepository.listByBill(
            bill.id,
            bill.establishmentId,
        );
        const payments = await this.paymentsRepository.listByBill(
            bill.id,
            bill.establishmentId,
        );
        const { remainingCents } = calculateBillBalance({
            items,
            payments: payments.map(({ payment }) => payment),
        });

        if (amountCents > remainingCents) {
            throw new ConflictError(
                'O valor do pagamento é maior que o restante da comanda',
            );
        }
    }

    private async serviceFeeOf(
        amountCents: number,
        establishmentId: string,
    ): Promise<number> {
        const establishment =
            await this.establishmentsRepository.findById(establishmentId);

        if (!establishment) {
            throw new NotFoundError('Estabelecimento não encontrado');
        }

        return calculateServiceFee(
            amountCents,
            establishment.serviceFeeBasisPoints,
        );
    }
}
