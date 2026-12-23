import { describe, expect, it } from 'vitest';
import { ProductVariation } from '@/entities/ProductVariation';
import type { IProductsRepository } from '@/repositories/IProductsRepository';
import { ESTABLISHMENT_ID, makeProduct } from '@/tests/factories';
import { mockOf } from '@/tests/mocks';
import { ListProductsUseCase } from './ListProductsUseCase';

describe('ListProductsUseCase', () => {
    it('repassa os filtros e devolve o preço como número, na ordem do repositório', async () => {
        const products = mockOf<IProductsRepository>();
        products.list.mockResolvedValue([
            makeProduct({
                variations: [
                    new ProductVariation(
                        { name: 'Dose', priceCents: 1999 },
                        'v1',
                    ),
                    new ProductVariation(
                        { name: 'Litro', priceCents: null },
                        'v2',
                    ),
                ],
            }),
            makeProduct({ name: 'Rum' }, 'produto-2'),
        ]);

        const result = await new ListProductsUseCase(products).execute({
            establishmentId: ESTABLISHMENT_ID,
            categoryId: 'categoria-1',
            active: false,
        });

        expect(products.list).toHaveBeenCalledWith(ESTABLISHMENT_ID, {
            categoryId: 'categoria-1',
            active: false,
        });
        expect(result.map((product) => product.id)).toEqual([
            'produto-1',
            'produto-2',
        ]);
        expect(result[0].variations).toEqual([
            { id: 'v1', name: 'Dose', price: 19.99, active: true },
            { id: 'v2', name: 'Litro', price: null, active: true },
        ]);
    });
});
