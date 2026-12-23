import { describe, expect, it } from 'vitest';
import type { ITablesRepository } from '@/repositories/ITablesRepository';
import { ESTABLISHMENT_ID, makeTable } from '@/tests/factories';
import { mockOf } from '@/tests/mocks';
import { CreateTableUseCase } from './CreateTableUseCase';

const INPUT = { establishmentId: ESTABLISHMENT_ID, identifier: '12A' };

describe('CreateTableUseCase', () => {
    it('grava a mesa ativa, procurando repetição só no próprio estabelecimento', async () => {
        const tables = mockOf<ITablesRepository>();
        tables.findByIdentifier.mockResolvedValue(null);

        await new CreateTableUseCase(tables).execute(INPUT);

        expect(tables.findByIdentifier).toHaveBeenCalledWith(
            '12A',
            ESTABLISHMENT_ID,
        );
        expect(tables.save.mock.calls[0][0]).toMatchObject({
            ...INPUT,
            active: true,
        });
    });

    it('recusa identificação repetida', async () => {
        const tables = mockOf<ITablesRepository>();
        tables.findByIdentifier.mockResolvedValue(makeTable());

        await expect(
            new CreateTableUseCase(tables).execute(INPUT),
        ).rejects.toThrow('Já existe uma mesa com essa identificação');
        expect(tables.save).not.toHaveBeenCalled();
    });
});
