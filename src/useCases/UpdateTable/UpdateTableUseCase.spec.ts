import { describe, expect, it } from 'vitest';
import type { ITablesRepository } from '@/repositories/ITablesRepository';
import { ESTABLISHMENT_ID, makeTable } from '@/tests/factories';
import { mockOf } from '@/tests/mocks';
import { UpdateTableUseCase } from './UpdateTableUseCase';

const INPUT = {
    id: 'mesa-1',
    establishmentId: ESTABLISHMENT_ID,
    identifier: '12a',
};

function setup() {
    const tables = mockOf<ITablesRepository>();
    tables.findById.mockResolvedValue(makeTable({ identifier: '12A' }));
    tables.findByIdentifier.mockResolvedValue(null);

    return { tables, sut: new UpdateTableUseCase(tables) };
}

describe('UpdateTableUseCase', () => {
    it('altera a identificação, inclusive só trocando maiúsculas da própria mesa', async () => {
        const { sut, tables } = setup();
        tables.findByIdentifier.mockResolvedValue(makeTable());

        await sut.execute(INPUT);

        expect(tables.updateIdentifier.mock.calls[0][0]).toMatchObject({
            id: 'mesa-1',
            identifier: '12a',
        });
    });

    it('recusa identificação de outra mesa', async () => {
        const { sut, tables } = setup();
        tables.findByIdentifier.mockResolvedValue(makeTable({}, 'mesa-2'));

        await expect(sut.execute(INPUT)).rejects.toThrow(
            'Já existe uma mesa com essa identificação',
        );
    });

    it('responde não encontrado para id de outro estabelecimento', async () => {
        const { sut, tables } = setup();
        tables.findById.mockResolvedValue(null);

        await expect(sut.execute(INPUT)).rejects.toThrow('Mesa não encontrada');
    });
});
