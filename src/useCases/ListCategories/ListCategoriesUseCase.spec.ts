import { describe, expect, it } from 'vitest';
import type { ICategoriesRepository } from '@/repositories/ICategoriesRepository';
import { ESTABLISHMENT_ID, makeCategory } from '@/tests/factories';
import { mockOf } from '@/tests/mocks';
import { ListCategoriesUseCase } from './ListCategoriesUseCase';

describe('ListCategoriesUseCase', () => {
    it('devolve ativas e inativas na ordem do repositório', async () => {
        const categories = mockOf<ICategoriesRepository>();
        categories.list.mockResolvedValue([
            makeCategory({ name: 'Bebidas', sortOrder: 0 }, 'a'),
            makeCategory(
                { name: 'Petiscos', sortOrder: 1, active: false },
                'b',
            ),
        ]);

        const result = await new ListCategoriesUseCase(categories).execute({
            establishmentId: ESTABLISHMENT_ID,
        });

        expect(categories.list).toHaveBeenCalledWith(ESTABLISHMENT_ID);
        expect(result).toEqual([
            { id: 'a', name: 'Bebidas', sortOrder: 0, active: true },
            { id: 'b', name: 'Petiscos', sortOrder: 1, active: false },
        ]);
    });
});
