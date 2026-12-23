import { describe, expect, it } from 'vitest';
import type { IProductsRepository } from '@/repositories/IProductsRepository';
import { ESTABLISHMENT_ID } from '@/tests/factories';
import { mockOf } from '@/tests/mocks';
import { SetProductVariationActiveUseCase } from './SetProductVariationActiveUseCase';

const INPUT = {
    id: 'produto-1',
    variationId: 'variacao-1',
    establishmentId: ESTABLISHMENT_ID,
    active: false,
};

function setup(updated: boolean) {
    const products = mockOf<IProductsRepository>();
    products.setVariationActive.mockResolvedValue(updated);

    return { products, sut: new SetProductVariationActiveUseCase(products) };
}

describe('SetProductVariationActiveUseCase', () => {
    it('grava só o novo valor, sem regravar nome e preço', async () => {
        const { sut, products } = setup(true);

        await sut.execute(INPUT);

        expect(products.setVariationActive).toHaveBeenCalledWith(
            'variacao-1',
            'produto-1',
            ESTABLISHMENT_ID,
            false,
        );
        expect(products.updateVariation).not.toHaveBeenCalled();
    });

    it('responde não encontrado para variação de outro produto ou estabelecimento', async () => {
        await expect(setup(false).sut.execute(INPUT)).rejects.toThrow(
            'Variação não encontrada',
        );
    });
});
