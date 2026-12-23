import { describe, expect, it } from 'vitest';
import type { IProductsRepository } from '@/repositories/IProductsRepository';
import { ESTABLISHMENT_ID, makeProduct } from '@/tests/factories';
import { mockOf } from '@/tests/mocks';
import { CreateProductVariationUseCase } from './CreateProductVariationUseCase';

const INPUT = {
    id: 'produto-1',
    establishmentId: ESTABLISHMENT_ID,
    name: 'Grande',
};

function setup() {
    const products = mockOf<IProductsRepository>();
    products.findById.mockResolvedValue(makeProduct());

    return { products, sut: new CreateProductVariationUseCase(products) };
}

describe('CreateProductVariationUseCase', () => {
    it.each([
        [45.5, 4550],
        [undefined, null],
        [null, null],
    ])('grava o preço %s como %s centavos', async (price, priceCents) => {
        const { sut, products } = setup();

        await sut.execute({ ...INPUT, price });

        expect(products.saveVariation.mock.calls[0][1]).toMatchObject({
            name: 'Grande',
            priceCents,
            active: true,
        });
    });

    it('recusa nome repetido no produto', async () => {
        const { sut, products } = setup();

        await expect(sut.execute({ ...INPUT, name: 'única' })).rejects.toThrow(
            'Já existe uma variação com o nome "única"',
        );
        expect(products.saveVariation).not.toHaveBeenCalled();
    });

    it.each([0, -1])('recusa preço %d', async (price) => {
        await expect(setup().sut.execute({ ...INPUT, price })).rejects.toThrow(
            'O preço deve ser maior que zero',
        );
    });

    it('responde não encontrado para produto de outro estabelecimento', async () => {
        const { sut, products } = setup();
        products.findById.mockResolvedValue(null);

        await expect(sut.execute(INPUT)).rejects.toThrow(
            'Produto não encontrado',
        );
    });
});
