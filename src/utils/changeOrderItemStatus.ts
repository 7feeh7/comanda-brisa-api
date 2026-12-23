import type { EmployeeRole } from '@/entities/Employee';
import { ConflictError } from '@/errors/ConflictError';
import { NotFoundError } from '@/errors/NotFoundError';
import type { IOrderItemsRepository } from '@/repositories/IOrderItemsRepository';
import {
    type OrderItemAction,
    resolveOrderItemTransition,
} from '@/rules/resolveOrderItemTransition';
import {
    CLOSED_BILL_MESSAGE,
    STALE_ITEM_MESSAGE,
    toTransitionError,
} from './transitionErrors';

export interface IChangeOrderItemStatusInput {
    id: string;
    establishmentId: string;
    employeeId: string;
    role: EmployeeRole;
}

export async function changeOrderItemStatus(
    orderItemsRepository: IOrderItemsRepository,
    action: Extract<OrderItemAction, 'start' | 'ready'>,
    { id, establishmentId, employeeId, role }: IChangeOrderItemStatusInput,
): Promise<void> {
    const found = await orderItemsRepository.findById(id, establishmentId);

    if (!found) {
        throw new NotFoundError('Item não encontrado');
    }

    const transition = resolveOrderItemTransition({
        action,
        role,
        destination: found.item.destination,
        status: found.item.status,
    });

    if (transition.kind === 'REJECTED') {
        throw toTransitionError(transition.reason);
    }

    if (transition.kind === 'UNCHANGED') {
        return;
    }

    if (found.billStatus !== 'OPEN') {
        throw new ConflictError(CLOSED_BILL_MESSAGE);
    }

    const changed = await orderItemsRepository.changeStatus({
        id,
        establishmentId,
        employeeId,
        from: transition.from,
        to: transition.to,
        changedAt: new Date(),
    });

    if (changed) {
        return;
    }

    // Outro aparelho mudou o item entre a leitura e a gravação; se fez a mesma mudança, não há conflito.
    const current = await orderItemsRepository.findById(id, establishmentId);

    if (current?.item.status !== transition.to) {
        throw new ConflictError(STALE_ITEM_MESSAGE);
    }
}
