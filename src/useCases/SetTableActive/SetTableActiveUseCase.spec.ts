import { describe, expect, it } from 'vitest';
import type { IBillsRepository } from '@/repositories/IBillsRepository';
import type { ITablesRepository } from '@/repositories/ITablesRepository';
import { ESTABLISHMENT_ID, makeBill, makeTable } from '@/tests/factories';
import { makeTransactionProvider, mockOf } from '@/tests/mocks';
import { SetTableActiveUseCase } from './SetTableActiveUseCase';

const INPUT = { id: 'mesa-1', establishmentId: ESTABLISHMENT_ID };

function setup() {
    const tables = mockOf<ITablesRepository>();
    const bills = mockOf<IBillsRepository>();
    tables.findByIdForUpdate.mockResolvedValue(makeTable());
    bills.findOpenByTableForUpdate.mockResolvedValue(null);

    return {
        tables,
        bills,
        sut: new SetTableActiveUseCase(
            tables,
            bills,
            makeTransactionProvider(),
        ),
    };
}

describe('SetTableActiveUseCase', () => {
    it.each([true, false])('grava active = %s', async (active) => {
        const { sut, tables } = setup();

        await sut.execute({ ...INPUT, active });

        expect(tables.setActive).toHaveBeenCalledWith(
            'mesa-1',
            ESTABLISHMENT_ID,
            active,
        );
    });

    it('recusa desativar mesa com comanda aberta', async () => {
        const { sut, tables, bills } = setup();
        bills.findOpenByTableForUpdate.mockResolvedValue(makeBill());

        await expect(sut.execute({ ...INPUT, active: false })).rejects.toThrow(
            'Mesa com comanda aberta não pode ser desativada',
        );
        expect(tables.setActive).not.toHaveBeenCalled();
    });

    it('responde não encontrado para id de outro estabelecimento', async () => {
        const { sut, tables } = setup();
        tables.findByIdForUpdate.mockResolvedValue(null);

        await expect(sut.execute({ ...INPUT, active: true })).rejects.toThrow(
            'Mesa não encontrada',
        );
    });
});
