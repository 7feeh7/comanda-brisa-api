import type { Bill } from '@/entities/Bill';
import { ConflictError } from '@/errors/ConflictError';
import { NotFoundError } from '@/errors/NotFoundError';
import type { IBillsRepository } from '@/repositories/IBillsRepository';
import { CLOSED_BILL_MESSAGE } from './transitionErrors';

export async function lockBill(
    billsRepository: IBillsRepository,
    id: string,
    establishmentId: string,
): Promise<Bill> {
    const bill = await billsRepository.findByIdForUpdate(id, establishmentId);

    if (!bill) {
        throw new NotFoundError('Comanda não encontrada');
    }

    return bill;
}

export function ensureOpenBill(bill: Bill): void {
    if (bill.status !== 'OPEN') {
        throw new ConflictError(CLOSED_BILL_MESSAGE);
    }
}

export async function lockOpenBill(
    billsRepository: IBillsRepository,
    id: string,
    establishmentId: string,
): Promise<Bill> {
    const bill = await lockBill(billsRepository, id, establishmentId);
    ensureOpenBill(bill);

    return bill;
}
