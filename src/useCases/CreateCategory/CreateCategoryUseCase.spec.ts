import { describe, expect, it } from 'vitest';
import type { ICategoriesRepository } from '@/repositories/ICategoriesRepository';
import { ESTABLISHMENT_ID, makeCategory } from '@/tests/factories';
import { mockOf } from '@/tests/mocks';
import { CreateCategoryUseCase } from './CreateCategoryUseCase';

const INPUT = { establishmentId: ESTABLISHMENT_ID, name: 'Petiscos' };

function setup() {
    const categories = mockOf<ICategoriesRepository>();
    categories.findByName.mockResolvedValue(null);
    categories.nextSortOrder.mockResolvedValue(4);

    return { categories, sut: new CreateCategoryUseCase(categories) };
}

describe('CreateCategoryUseCase', () => {
    it('usa a ordem informada, inclusive zero', async () => {
        const { sut, categories } = setup();

        await sut.execute({ ...INPUT, sortOrder: 0 });

        expect(categories.save.mock.calls[0][0]).toMatchObject({
            ...INPUT,
            sortOrder: 0,
            active: true,
        });
    });

    it('vai para o fim da lista quando a ordem não é informada', async () => {
        const { sut, categories } = setup();

        await sut.execute(INPUT);

        expect(categories.save.mock.calls[0][0].sortOrder).toBe(4);
    });

    it('recusa nome repetido, procurando só no próprio estabelecimento', async () => {
        const { sut, categories } = setup();
        categories.findByName.mockResolvedValue(makeCategory());

        await expect(sut.execute(INPUT)).rejects.toThrow(
            'Já existe uma categoria com esse nome',
        );
        expect(categories.findByName).toHaveBeenCalledWith(
            'Petiscos',
            ESTABLISHMENT_ID,
        );
    });
});
