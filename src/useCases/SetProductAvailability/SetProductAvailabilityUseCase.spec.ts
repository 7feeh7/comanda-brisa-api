import { describe, expect, it } from 'vitest';
import type { IProductsRepository } from '@/repositories/IProductsRepository';
import { ESTABLISHMENT_ID } from '@/tests/factories';
import { mockOf } from '@/tests/mocks';
import { SetProductAvailabilityUseCase } from './SetProductAvailabilityUseCase';

const INPUT = {
    id: 'produto-1',
    establishmentId: ESTABLISHMENT_ID,
    available: false,
};

describe('SetProductAvailabilityUseCase', () => {
    it('grava o novo valor', async () => {
        const products = mockOf<IProductsRepository>();
        products.setAvailable.mockResolvedValue(true);

        await new SetProductAvailabilityUseCase(products).execute(INPUT);

        expect(products.setAvailable).toHaveBeenCalledWith(
            'produto-1',
            ESTABLISHMENT_ID,
            false,
        );
    });

    it('responde não encontrado para id de outro estabelecimento', async () => {
        const products = mockOf<IProductsRepository>();
        products.setAvailable.mockResolvedValue(false);

        await expect(
            new SetProductAvailabilityUseCase(products).execute(INPUT),
        ).rejects.toThrow('Produto não encontrado');
    });
});
