import { describe, expect, it } from 'vitest';
import { ProductVariation } from '@/entities/ProductVariation';
import type { ICategoriesRepository } from '@/repositories/ICategoriesRepository';
import type { IProductsRepository } from '@/repositories/IProductsRepository';
import { ESTABLISHMENT_ID, makeCategory, makeProduct } from '@/tests/factories';
import { mockOf } from '@/tests/mocks';
import { GetMenuUseCase } from './GetMenuUseCase';

function setup() {
    const categories = mockOf<ICategoriesRepository>();
    const products = mockOf<IProductsRepository>();
    categories.list.mockResolvedValue([
        makeCategory({ name: 'Bebidas' }, 'bebidas'),
        makeCategory({ name: 'Petiscos' }, 'petiscos'),
    ]);

    return {
        categories,
        products,
        sut: new GetMenuUseCase(categories, products),
    };
}

describe('GetMenuUseCase', () => {
    it('agrupa por categoria, em ordem alfabética, com o produto em falta marcado', async () => {
        const { sut, products, categories } = setup();
        products.list.mockResolvedValue([
            makeProduct({ categoryId: 'petiscos', name: 'Isca' }, 'isca'),
            makeProduct(
                {
                    categoryId: 'petiscos',
                    name: 'Água-viva frita',
                    available: false,
                },
                'agua-viva',
            ),
            makeProduct({ categoryId: 'bebidas', name: 'Skol' }, 'skol'),
        ]);

        const menu = await sut.execute({ establishmentId: ESTABLISHMENT_ID });

        expect(menu.map((category) => category.name)).toEqual([
            'Bebidas',
            'Petiscos',
        ]);
        expect(
            menu[1].products.map(({ id, available }) => [id, available]),
        ).toEqual([
            ['agua-viva', false],
            ['isca', true],
        ]);
        expect(categories.list).toHaveBeenCalledWith(ESTABLISHMENT_ID, {
            active: true,
        });
        expect(products.list).toHaveBeenCalledWith(ESTABLISHMENT_ID, {
            active: true,
        });
    });

    it('esconde variação sem preço ou inativa, produto sem variação vendável e categoria vazia', async () => {
        const { sut, products } = setup();
        const dose = new ProductVariation(
            { name: 'Dose', priceCents: 1200 },
            'dose',
        );
        const unpriced = new ProductVariation({
            name: 'Litro',
            priceCents: null,
        });
        const inactive = new ProductVariation({
            name: 'Garrafa',
            priceCents: 9000,
            active: false,
        });
        products.list.mockResolvedValue([
            makeProduct(
                {
                    categoryId: 'bebidas',
                    variations: [dose, unpriced, inactive],
                },
                'rum',
            ),
            makeProduct(
                { categoryId: 'petiscos', variations: [unpriced] },
                'tequila',
            ),
        ]);

        const menu = await sut.execute({ establishmentId: ESTABLISHMENT_ID });

        expect(menu).toHaveLength(1);
        expect(menu[0].products).toHaveLength(1);
        expect(menu[0].products[0].variations).toEqual([
            { id: 'dose', name: 'Dose', price: 12 },
        ]);
    });

    it('não mostra produto de categoria inativa', async () => {
        const { sut, products } = setup();
        products.list.mockResolvedValue([
            makeProduct({ categoryId: 'categoria-inativa' }),
        ]);

        await expect(
            sut.execute({ establishmentId: ESTABLISHMENT_ID }),
        ).resolves.toEqual([]);
    });
});
