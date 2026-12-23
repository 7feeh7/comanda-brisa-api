import { describe, expect, it } from 'vitest';
import { ProductVariation } from '@/entities/ProductVariation';
import type { IProductsRepository } from '@/repositories/IProductsRepository';
import { ESTABLISHMENT_ID, makeProduct } from '@/tests/factories';
import { mockOf } from '@/tests/mocks';
import { UpdateProductVariationUseCase } from './UpdateProductVariationUseCase';

const INPUT = {
    id: 'produto-1',
    variationId: 'dose',
    establishmentId: ESTABLISHMENT_ID,
    name: 'Dose',
    price: 15,
};

function setup() {
    const products = mockOf<IProductsRepository>();
    products.findById.mockResolvedValue(
        makeProduct({
            variations: [
                new ProductVariation(
                    { name: 'Dose', priceCents: 1200 },
                    'dose',
                ),
                new ProductVariation(
                    { name: 'Litro', priceCents: 15000 },
                    'litro',
                ),
            ],
        }),
    );

    return { products, sut: new UpdateProductVariationUseCase(products) };
}

describe('UpdateProductVariationUseCase', () => {
    it('altera o preço mantendo o próprio nome', async () => {
        const { sut, products } = setup();

        await sut.execute(INPUT);

        expect(products.updateVariation.mock.calls[0][1]).toMatchObject({
            id: 'dose',
            name: 'Dose',
            priceCents: 1500,
        });
    });

    it('deixa a variação sem preço quando ele vem vazio', async () => {
        const { sut, products } = setup();

        await sut.execute({ ...INPUT, price: null as never });

        expect(products.updateVariation.mock.calls[0][1].priceCents).toBeNull();
    });

    it('recusa nome de outra variação e preço inválido', async () => {
        const { sut, products } = setup();

        await expect(sut.execute({ ...INPUT, name: 'LITRO' })).rejects.toThrow(
            'Já existe uma variação com o nome "LITRO"',
        );
        await expect(sut.execute({ ...INPUT, price: 0 })).rejects.toThrow(
            'O preço deve ser maior que zero',
        );
        expect(products.updateVariation).not.toHaveBeenCalled();
    });

    it('responde não encontrado para variação de outro produto ou produto de outro estabelecimento', async () => {
        const { sut, products } = setup();

        await expect(
            sut.execute({ ...INPUT, variationId: 'de-outro-produto' }),
        ).rejects.toThrow('Variação não encontrada');

        products.findById.mockResolvedValue(null);
        await expect(sut.execute(INPUT)).rejects.toThrow(
            'Variação não encontrada',
        );
    });
});
