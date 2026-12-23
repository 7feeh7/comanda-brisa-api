import { describe, expect, it, vi } from 'vitest';
import type { ICategoriesRepository } from '@/repositories/ICategoriesRepository';
import type { IProductsRepository } from '@/repositories/IProductsRepository';
import { ESTABLISHMENT_ID, makeCategory } from '@/tests/factories';
import { mockOf } from '@/tests/mocks';
import { CreateProductUseCase } from './CreateProductUseCase';

const INPUT = {
    establishmentId: ESTABLISHMENT_ID,
    categoryId: 'categoria-1',
    name: 'Rum',
    destination: 'COUNTER',
    variations: [
        { name: 'Dose', price: 19.99 },
        { name: 'Litro', price: null },
    ],
} as const;

function setup() {
    const products = mockOf<IProductsRepository>();
    const categories = mockOf<ICategoriesRepository>();
    const runInTransaction = vi.fn((work: () => Promise<unknown>) => work());
    categories.findById.mockResolvedValue(makeCategory());

    return {
        products,
        categories,
        runInTransaction,
        sut: new CreateProductUseCase(products, categories, {
            runInTransaction: runInTransaction as never,
        }),
    };
}

function inputWith(variations: { name: string; price?: number }[]) {
    return { ...INPUT, variations };
}

describe('CreateProductUseCase', () => {
    it('grava produto e variações numa única transação, com preço em centavos', async () => {
        const { sut, products, runInTransaction } = setup();

        await sut.execute(inputWith([...INPUT.variations] as never));

        expect(runInTransaction).toHaveBeenCalledTimes(1);
        expect(products.save).toHaveBeenCalledTimes(1);
        expect(products.save.mock.calls[0][0]).toMatchObject({
            establishmentId: ESTABLISHMENT_ID,
            name: 'Rum',
            description: null,
            imageUrl: null,
            available: true,
            active: true,
            variations: [
                { name: 'Dose', priceCents: 1999 },
                { name: 'Litro', priceCents: null },
            ],
        });
    });

    it('recusa produto sem variação', async () => {
        await expect(setup().sut.execute(inputWith([]))).rejects.toThrow(
            'O produto deve ter pelo menos uma variação',
        );
    });

    it('recusa categoria inexistente ou inativa', async () => {
        for (const category of [null, makeCategory({ active: false })]) {
            const { sut, categories, products } = setup();
            categories.findById.mockResolvedValue(category);

            await expect(
                sut.execute(inputWith([{ name: 'Dose' }])),
            ).rejects.toThrow('Categoria não encontrada');
            expect(products.save).not.toHaveBeenCalled();
        }
    });

    it('recusa nome de variação repetido, sem diferenciar maiúsculas', async () => {
        const { sut, products } = setup();

        await expect(
            sut.execute(inputWith([{ name: 'Dose' }, { name: 'DOSE' }])),
        ).rejects.toThrow('Já existe uma variação com o nome "DOSE"');
        expect(products.save).not.toHaveBeenCalled();
    });
});
