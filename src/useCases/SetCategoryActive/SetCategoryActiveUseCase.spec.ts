import { describe, expect, it } from 'vitest';
import type { ICategoriesRepository } from '@/repositories/ICategoriesRepository';
import { ESTABLISHMENT_ID } from '@/tests/factories';
import { mockOf } from '@/tests/mocks';
import { SetCategoryActiveUseCase } from './SetCategoryActiveUseCase';

const INPUT = { id: 'categoria-1', establishmentId: ESTABLISHMENT_ID };

describe('SetCategoryActiveUseCase', () => {
    it.each([true, false])('grava active = %s', async (active) => {
        const categories = mockOf<ICategoriesRepository>();
        categories.setActive.mockResolvedValue(true);

        await new SetCategoryActiveUseCase(categories).execute({
            ...INPUT,
            active,
        });

        expect(categories.setActive).toHaveBeenCalledWith(
            'categoria-1',
            ESTABLISHMENT_ID,
            active,
        );
    });

    it('responde não encontrado para id de outro estabelecimento', async () => {
        const categories = mockOf<ICategoriesRepository>();
        categories.setActive.mockResolvedValue(false);

        await expect(
            new SetCategoryActiveUseCase(categories).execute({
                ...INPUT,
                active: true,
            }),
        ).rejects.toThrow('Categoria não encontrada');
    });
});
