import type { EmployeeRole } from '@/entities/Employee';
import { ConflictError } from '@/errors/ConflictError';
import { NotFoundError } from '@/errors/NotFoundError';
import type { ITransactionProvider } from '@/providers/ITransactionProvider';
import type {
    IBillOrderItem,
    IOrderItemsRepository,
} from '@/repositories/IOrderItemsRepository';
import {
    type OrderItemTransition,
    resolveOrderItemTransition,
} from '@/rules/resolveOrderItemTransition';
import {
    STALE_ITEM_MESSAGE,
    toTransitionError,
} from '@/utils/transitionErrors';
import type { IDeliverOrderItemsRequestDTO } from './DeliverOrderItemsDTO';

type DeliverOrderItemsInput = IDeliverOrderItemsRequestDTO & {
    employeeId: string;
    establishmentId: string;
    role: EmployeeRole;
};

interface IItemDelivery {
    id: string;
    isBillOpen: boolean;
    transition: OrderItemTransition;
}

function resolveDelivery(
    { item, billStatus }: IBillOrderItem,
    role: EmployeeRole,
): IItemDelivery {
    return {
        id: item.id,
        isBillOpen: billStatus === 'OPEN',
        transition: resolveOrderItemTransition({
            action: 'deliver',
            role,
            destination: item.destination,
            status: item.status,
        }),
    };
}

function isRefused({ transition, isBillOpen }: IItemDelivery): boolean {
    return (
        transition.kind === 'REJECTED' ||
        (transition.kind === 'CHANGE' && !isBillOpen)
    );
}

function ensureAllDeliverable(deliveries: IItemDelivery[]): void {
    for (const { transition } of deliveries) {
        if (transition.kind === 'REJECTED' && transition.reason === 'ROLE') {
            throw toTransitionError(transition.reason);
        }
    }

    const refusedIds = deliveries.filter(isRefused).map(({ id }) => id);

    if (refusedIds.length > 0) {
        throw new ConflictError(
            `Nenhum item foi entregue. Itens que não podem ser entregues: ${refusedIds.join(', ')}`,
        );
    }
}

export class DeliverOrderItemsUseCase {
    constructor(
        private readonly orderItemsRepository: IOrderItemsRepository,
        private readonly transactionProvider: ITransactionProvider,
    ) {}

    async execute(input: DeliverOrderItemsInput): Promise<void> {
        await this.transactionProvider.runInTransaction(() =>
            this.deliver(input),
        );
    }

    private async deliver({
        ids,
        employeeId,
        establishmentId,
        role,
    }: DeliverOrderItemsInput): Promise<void> {
        const uniqueIds = [...new Set(ids)];
        const items = await this.orderItemsRepository.findManyForUpdate(
            uniqueIds,
            establishmentId,
        );

        if (items.length < uniqueIds.length) {
            const foundIds = new Set(items.map(({ item }) => item.id));
            const missingIds = uniqueIds.filter((id) => !foundIds.has(id));

            throw new NotFoundError(
                `Itens não encontrados: ${missingIds.join(', ')}`,
            );
        }

        const deliveries = items.map((item) => resolveDelivery(item, role));
        const changedAt = new Date();

        ensureAllDeliverable(deliveries);

        for (const { id, transition } of deliveries) {
            if (transition.kind !== 'CHANGE') {
                continue;
            }

            const changed = await this.orderItemsRepository.changeStatus({
                id,
                establishmentId,
                employeeId,
                from: transition.from,
                to: transition.to,
                changedAt,
            });

            if (!changed) {
                throw new ConflictError(STALE_ITEM_MESSAGE);
            }
        }
    }
}
