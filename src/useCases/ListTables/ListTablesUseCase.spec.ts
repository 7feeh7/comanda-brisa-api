import { describe, expect, it } from 'vitest';
import type { ITablesRepository } from '@/repositories/ITablesRepository';
import { ESTABLISHMENT_ID, makeTable } from '@/tests/factories';
import { mockOf } from '@/tests/mocks';
import { ListTablesUseCase } from './ListTablesUseCase';

function setup() {
    const tables = mockOf<ITablesRepository>();
    tables.list.mockResolvedValue([]);

    return { tables, sut: new ListTablesUseCase(tables) };
}

describe('ListTablesUseCase', () => {
    it('ordena a identificação em ordem natural e informa a comanda aberta', async () => {
        const { sut, tables } = setup();
        tables.list.mockResolvedValue(
            ['Guarda-sol 3', '10', '2', '1'].map((identifier) => ({
                table: makeTable({ identifier }, `mesa-${identifier}`),
                openBillId: identifier === '2' ? 'comanda-1' : null,
            })),
        );

        const result = await sut.execute({
            establishmentId: ESTABLISHMENT_ID,
            role: 'WAITER',
        });

        expect(result.map((table) => table.identifier)).toEqual([
            '1',
            '2',
            '10',
            'Guarda-sol 3',
        ]);
        expect(result.map((table) => table.openBillId)).toEqual([
            null,
            'comanda-1',
            null,
            null,
        ]);
    });

    it.each([
        ['OWNER', true, true],
        ['OWNER', undefined, false],
        ['WAITER', true, false],
    ] as const)(
        'perfil %s com includeInactive=%s busca inativas: %s',
        async (role, includeInactive, expected) => {
            const { sut, tables } = setup();

            await sut.execute({
                establishmentId: ESTABLISHMENT_ID,
                role,
                includeInactive,
            });

            expect(tables.list).toHaveBeenCalledWith(ESTABLISHMENT_ID, {
                includeInactive: expected,
            });
        },
    );
});
