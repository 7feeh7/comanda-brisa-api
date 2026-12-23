import { describe, expect, it } from 'vitest';
import type { IBillsRepository } from '@/repositories/IBillsRepository';
import { ESTABLISHMENT_ID, makeBill } from '@/tests/factories';
import { mockOf } from '@/tests/mocks';
import { ListBillsUseCase } from './ListBillsUseCase';

describe('ListBillsUseCase', () => {
    it('repassa os filtros e devolve consumo em reais e itens não entregues', async () => {
        const bills = mockOf<IBillsRepository>();
        bills.list.mockResolvedValue([
            {
                bill: makeBill(),
                table: { id: 'mesa-1', identifier: '7' },
                waiter: { id: 'garcom-1', name: 'Ana' },
                closedBy: null,
                consumptionCents: 5997,
                undeliveredItems: 2,
            },
        ]);

        const result = await new ListBillsUseCase(bills).execute({
            establishmentId: ESTABLISHMENT_ID,
            status: 'OPEN',
            tableId: 'mesa-1',
        });

        expect(bills.list).toHaveBeenCalledWith(ESTABLISHMENT_ID, {
            status: 'OPEN',
            tableId: 'mesa-1',
        });
        expect(result).toEqual([
            {
                id: 'comanda-1',
                status: 'OPEN',
                table: { id: 'mesa-1', identifier: '7' },
                waiter: { id: 'garcom-1', name: 'Ana' },
                openedAt: '2026-12-23T15:00:00.000Z',
                consumption: 59.97,
                undeliveredItems: 2,
            },
        ]);
    });
});
