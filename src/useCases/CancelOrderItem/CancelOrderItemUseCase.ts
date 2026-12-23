import type { EmployeeRole } from '@/entities/Employee';
import type { OrderItem } from '@/entities/OrderItem';
import { ConflictError } from '@/errors/ConflictError';
import { NotFoundError } from '@/errors/NotFoundError';
import type { ITransactionProvider } from '@/providers/ITransactionProvider';
import type { IBillsRepository } from '@/repositories/IBillsRepository';
import type {
    IBillOrderItem,
    IOrderItemsRepository,
} from '@/repositories/IOrderItemsRepository';
import type { IPaymentsRepository } from '@/repositories/IPaymentsRepository';
import { calculateBillBalance } from '@/rules/calculateBillAmounts';
import { resolveOrderItemTransition } from '@/rules/resolveOrderItemTransition';
import {
    CLOSED_BILL_MESSAGE,
    STALE_ITEM_MESSAGE,
    toTransitionError,
} from '@/utils/transitionErrors';
import type {
    ICancelOrderItemParamsDTO,
    ICancelOrderItemRequestDTO,
} from './CancelOrderItemDTO';

type CancelOrderItemInput = ICancelOrderItemParamsDTO &
    ICancelOrderItemRequestDTO & {
        employeeId: string;
        establishmentId: string;
        role: EmployeeRole;
    };

export class CancelOrderItemUseCase {
    constructor(
        private readonly orderItemsRepository: IOrderItemsRepository,
        private readonly billsRepository: IBillsRepository,
        private readonly paymentsRepository: IPaymentsRepository,
        private readonly transactionProvider: ITransactionProvider,
    ) {}

    async execute(input: CancelOrderItemInput): Promise<void> {
        await this.transactionProvider.runInTransaction(() =>
            this.cancel(input),
        );
    }

    private async cancel({
        id,
        reason,
        employeeId,
        establishmentId,
        role,
    }: CancelOrderItemInput): Promise<void> {
        const { billId } = await this.findItem(id, establishmentId);
        const bill = await this.billsRepository.findByIdForUpdate(
            billId,
            establishmentId,
        );
        // Relê o item: ele pode ter mudado enquanto a trava da comanda era aguardada.
        const { item } = await this.findItem(id, establishmentId);
        const transition = resolveOrderItemTransition({
            action: 'cancel',
            role,
            destination: item.destination,
            status: item.status,
        });

        if (transition.kind === 'REJECTED') {
            throw toTransitionError(transition.reason);
        }

        if (transition.kind === 'UNCHANGED') {
            return;
        }

        if (bill?.status !== 'OPEN') {
            throw new ConflictError(CLOSED_BILL_MESSAGE);
        }

        await this.ensurePaymentsStayCovered(item, billId, establishmentId);

        const changed = await this.orderItemsRepository.changeStatus({
            id,
            establishmentId,
            employeeId,
            from: transition.from,
            to: transition.to,
            changedAt: new Date(),
            cancellationReason: reason,
        });

        if (!changed) {
            throw new ConflictError(STALE_ITEM_MESSAGE);
        }
    }

    private async findItem(
        id: string,
        establishmentId: string,
    ): Promise<IBillOrderItem> {
        const found = await this.orderItemsRepository.findById(
            id,
            establishmentId,
        );

        if (!found) {
            throw new NotFoundError('Item não encontrado');
        }

        return found;
    }

    private async ensurePaymentsStayCovered(
        canceledItem: OrderItem,
        billId: string,
        establishmentId: string,
    ): Promise<void> {
        const items = await this.orderItemsRepository.listByBill(
            billId,
            establishmentId,
        );
        const payments = await this.paymentsRepository.listByBill(
            billId,
            establishmentId,
        );
        const { remainingCents } = calculateBillBalance({
            items: items.filter((item) => item.id !== canceledItem.id),
            payments: payments.map(({ payment }) => payment),
        });

        if (remainingCents < 0) {
            throw new ConflictError(
                'O cancelamento deixaria o consumo menor que o valor já pago. Cancele antes o pagamento.',
            );
        }
    }
}
