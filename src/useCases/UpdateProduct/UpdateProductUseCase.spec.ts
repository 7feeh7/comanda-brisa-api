import { describe, expect, it } from 'vitest';
import type { ICategoriesRepository } from '@/repositories/ICategoriesRepository';
import type { IProductsRepository } from '@/repositories/IProductsRepository';
import { ESTABLISHMENT_ID, makeCategory, makeProduct } from '@/tests/factories';
import { mockOf } from '@/tests/mocks';
import { UpdateProductUseCase } from './UpdateProductUseCase';

const INPUT = {
    id: 'produto-1',
    establishmentId: ESTABLISHMENT_ID,
    categoryId: 'categoria-1',
    name: 'Batata rústica',
    description: 'Com alecrim',
    destination: 'COUNTER',
} as const;

function setup() {
    const products = mockOf<IProductsRepository>();
    const categories = mockOf<ICategoriesRepository>();
    products.findById.mockResolvedValue(makeProduct());
    categories.findById.mockResolvedValue(null);

    return {
        products,
        categories,
        sut: new UpdateProductUseCase(products, categories),
    };
}

describe('UpdateProductUseCase', () => {
    it('altera os dados sem conferir a categoria quando ela não muda', async () => {
        const { sut, products, categories } = setup();

        await sut.execute(INPUT);

        expect(categories.findById).not.toHaveBeenCalled();
        expect(products.update.mock.calls[0][0]).toMatchObject({
            name: 'Batata rústica',
            description: 'Com alecrim',
            destination: 'COUNTER',
            imageUrl: null,
        });
    });

    it('troca para outra categoria ativa', async () => {
        const { sut, products, categories } = setup();
        categories.findById.mockResolvedValue(makeCategory({}, 'categoria-2'));

        await sut.execute({ ...INPUT, categoryId: 'categoria-2' });

        expect(products.update.mock.calls[0][0].categoryId).toBe('categoria-2');
    });

    it('recusa categoria de outro estabelecimento ou inativa', async () => {
        for (const category of [null, makeCategory({ active: false })]) {
            const { sut, products, categories } = setup();
            categories.findById.mockResolvedValue(category);

            await expect(
                sut.execute({ ...INPUT, categoryId: 'categoria-2' }),
            ).rejects.toThrow('Categoria não encontrada');
            expect(products.update).not.toHaveBeenCalled();
        }
    });

    it('responde não encontrado para produto de outro estabelecimento', async () => {
        const { sut, products } = setup();
        products.findById.mockResolvedValue(null);

        await expect(sut.execute(INPUT)).rejects.toThrow(
            'Produto não encontrado',
        );
    });
});
