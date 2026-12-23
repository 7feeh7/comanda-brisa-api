import { describe, expect, it } from 'vitest';
import type { ICategoriesRepository } from '@/repositories/ICategoriesRepository';
import { ESTABLISHMENT_ID, makeCategory } from '@/tests/factories';
import { mockOf } from '@/tests/mocks';
import { UpdateCategoryUseCase } from './UpdateCategoryUseCase';

const INPUT = {
    id: 'categoria-1',
    establishmentId: ESTABLISHMENT_ID,
    name: 'Porções',
};

function setup() {
    const categories = mockOf<ICategoriesRepository>();
    categories.findById.mockResolvedValue(makeCategory({ sortOrder: 3 }));
    categories.findByName.mockResolvedValue(null);

    return { categories, sut: new UpdateCategoryUseCase(categories) };
}

describe('UpdateCategoryUseCase', () => {
    it('altera nome e ordem, e mantém a ordem quando ela não é informada', async () => {
        const { sut, categories } = setup();

        await sut.execute(INPUT);
        expect(categories.update.mock.calls[0][0]).toMatchObject({
            name: 'Porções',
            sortOrder: 3,
        });

        await sut.execute({ ...INPUT, sortOrder: 0 });
        expect(categories.update.mock.calls[1][0].sortOrder).toBe(0);
    });

    it('recusa nome de outra categoria', async () => {
        const { sut, categories } = setup();
        categories.findByName.mockResolvedValue(makeCategory({}, 'outra'));

        await expect(sut.execute(INPUT)).rejects.toThrow(
            'Já existe uma categoria com esse nome',
        );
    });

    it('responde não encontrado para id de outro estabelecimento', async () => {
        const { sut, categories } = setup();
        categories.findById.mockResolvedValue(null);

        await expect(sut.execute(INPUT)).rejects.toThrow(
            'Categoria não encontrada',
        );
    });
});
