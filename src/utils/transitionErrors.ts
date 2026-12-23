import type { AppError } from '@/errors/AppError';
import { ConflictError } from '@/errors/ConflictError';
import { ForbiddenError } from '@/errors/ForbiddenError';
import { ValidationError } from '@/errors/ValidationError';
import type { RejectionReason } from '@/rules/resolveOrderItemTransition';

export const STALE_ITEM_MESSAGE = 'O item mudou de status. Atualize a tela.';

export const CLOSED_BILL_MESSAGE = 'A comanda não está aberta';

export function toTransitionError(reason: RejectionReason): AppError {
    switch (reason) {
        case 'ROLE':
            return new ForbiddenError(
                'Seu perfil não pode fazer essa mudança neste item',
            );
        case 'DESTINATION':
            return new ValidationError(
                'Item de entrega direta não passa por preparo',
            );
        case 'STATUS':
            return new ConflictError(STALE_ITEM_MESSAGE);
    }
}
