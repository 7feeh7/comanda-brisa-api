import { describe, expect, it } from 'vitest';
import type { IProductsRepository } from '@/repositories/IProductsRepository';
import { ESTABLISHMENT_ID } from '@/tests/factories';
import { mockOf } from '@/tests/mocks';
import { SetProductActiveUseCase } from './SetProductActiveUseCase';

const INPUT = {
    id: 'produto-1',
    establishmentId: ESTABLISHMENT_ID,
    active: false,
};

describe('SetProductActiveUseCase', () => {
    it('grava o novo valor', async () => {
        const products = mockOf<IProductsRepository>();
        products.setActive.mockResolvedValue(true);

        await new SetProductActiveUseCase(products).execute(INPUT);

        expect(products.setActive).toHaveBeenCalledWith(
            'produto-1',
            ESTABLISHMENT_ID,
            false,
        );
    });

    it('responde não encontrado para id de outro estabelecimento', async () => {
        const products = mockOf<IProductsRepository>();
        products.setActive.mockResolvedValue(false);

        await expect(
            new SetProductActiveUseCase(products).execute(INPUT),
        ).rejects.toThrow('Produto não encontrado');
    });
});
