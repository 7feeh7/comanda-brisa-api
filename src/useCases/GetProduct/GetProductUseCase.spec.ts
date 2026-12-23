import { describe, expect, it } from 'vitest';
import type { IProductsRepository } from '@/repositories/IProductsRepository';
import { ESTABLISHMENT_ID, makeProduct } from '@/tests/factories';
import { mockOf } from '@/tests/mocks';
import { GetProductUseCase } from './GetProductUseCase';

const INPUT = { id: 'produto-1', establishmentId: ESTABLISHMENT_ID };

describe('GetProductUseCase', () => {
    it('devolve o produto com as variações', async () => {
        const products = mockOf<IProductsRepository>();
        products.findById.mockResolvedValue(makeProduct());

        const result = await new GetProductUseCase(products).execute(INPUT);

        expect(result).toMatchObject({
            id: 'produto-1',
            name: 'Batata frita',
            variations: [{ id: 'variacao-1', name: 'Única', price: 35 }],
        });
    });

    it('responde não encontrado para id de outro estabelecimento', async () => {
        const products = mockOf<IProductsRepository>();
        products.findById.mockResolvedValue(null);

        await expect(
            new GetProductUseCase(products).execute(INPUT),
        ).rejects.toThrow('Produto não encontrado');
    });
});
