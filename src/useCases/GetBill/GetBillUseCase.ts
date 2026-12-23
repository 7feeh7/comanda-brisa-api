import { NotFoundError } from '@/errors/NotFoundError';
import type { IBillsRepository } from '@/repositories/IBillsRepository';
import type { IEstablishmentsRepository } from '@/repositories/IEstablishmentsRepository';
import type { IOrdersRepository } from '@/repositories/IOrdersRepository';
import type {
    IPaymentDetails,
    IPaymentsRepository,
} from '@/repositories/IPaymentsRepository';
import { calculateBillAmounts } from '@/rules/calculateBillAmounts';
import { centsToAmount } from '@/utils/money';
import { toOrderResponse } from '@/utils/toOrderResponse';
import type { IGetBillParamsDTO, IGetBillResponseDTO } from './GetBillDTO';

function toOptionalAmount(cents: number | null): number | null {
    return cents === null ? null : centsToAmount(cents);
}

function toPaymentResponse({
    payment,
    receivedBy,
    canceledBy,
}: IPaymentDetails): IGetBillResponseDTO['payments'][number] {
    return {
        id: payment.id,
        method: payment.method,
        amount: centsToAmount(payment.amountCents),
        serviceFee: centsToAmount(payment.serviceFeeCents),
        amountReceived: toOptionalAmount(payment.amountReceivedCents),
        changeAmount: toOptionalAmount(payment.changeAmountCents),
        paidAt: payment.paidAt.toISOString(),
        receivedBy,
        canceledAt: payment.canceledAt?.toISOString() ?? null,
        canceledBy,
    };
}

export class GetBillUseCase {
    constructor(
        private readonly billsRepository: IBillsRepository,
        private readonly ordersRepository: IOrdersRepository,
        private readonly paymentsRepository: IPaymentsRepository,
        private readonly establishmentsRepository: IEstablishmentsRepository,
    ) {}

    async execute({
        id,
        establishmentId,
    }: IGetBillParamsDTO & {
        establishmentId: string;
    }): Promise<IGetBillResponseDTO> {
        const details = await this.billsRepository.findDetails(
            id,
            establishmentId,
        );
        const establishment =
            await this.establishmentsRepository.findById(establishmentId);

        if (!details || !establishment) {
            throw new NotFoundError('Comanda não encontrada');
        }

        const orders = await this.ordersRepository.listByBill(
            id,
            establishmentId,
        );
        const payments = await this.paymentsRepository.listByBill(
            id,
            establishmentId,
        );
        const amounts = calculateBillAmounts({
            items: orders.flatMap((order) => order.items),
            payments: payments.map(({ payment }) => payment),
            serviceFeeBasisPoints: establishment.serviceFeeBasisPoints,
        });

        return {
            id: details.bill.id,
            status: details.bill.status,
            table: details.table,
            waiter: details.waiter,
            openedAt: details.bill.openedAt.toISOString(),
            closedAt: details.bill.closedAt?.toISOString() ?? null,
            closedBy: details.closedBy,
            consumption: centsToAmount(amounts.consumptionCents),
            suggestedServiceFee: centsToAmount(
                amounts.suggestedServiceFeeCents,
            ),
            paidAmount: centsToAmount(amounts.paidAmountCents),
            paidServiceFee: centsToAmount(amounts.paidServiceFeeCents),
            remaining: centsToAmount(amounts.remainingCents),
            orders: orders.map(toOrderResponse),
            payments: payments.map(toPaymentResponse),
        };
    }
}
