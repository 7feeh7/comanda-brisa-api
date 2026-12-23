import { describe, expect, it, vi } from 'vitest';
import type { IBillsRepository } from '@/repositories/IBillsRepository';
import type { IOrdersRepository } from '@/repositories/IOrdersRepository';
import type {
    IOrderableVariation,
    IProductsRepository,
} from '@/repositories/IProductsRepository';
import type { ITablesRepository } from '@/repositories/ITablesRepository';
import { ESTABLISHMENT_ID, makeBill, makeTable } from '@/tests/factories';
import { mockOf } from '@/tests/mocks';
import { CreateOrderUseCase } from './CreateOrderUseCase';

const VARIATION: IOrderableVariation = {
    variationId: 'variacao-1',
    variationName: 'Única',
    priceCents: 3500,
    variationActive: true,
    productName: 'Batata frita',
    destination: 'KITCHEN',
    productActive: true,
    productAvailable: true,
    categoryActive: true,
};

const INPUT = {
    id: 'pedido-1',
    tableId: 'mesa-1',
    employeeId: 'garcom-2',
    establishmentId: ESTABLISHMENT_ID,
    items: [
        { productVariationId: 'variacao-1', quantity: 2, note: 'sem sal' },
        { productVariationId: 'variacao-1', quantity: 1, note: '' },
    ],
};

function setup() {
    const tables = mockOf<ITablesRepository>();
    const bills = mockOf<IBillsRepository>();
    const orders = mockOf<IOrdersRepository>();
    const products = mockOf<IProductsRepository>();
    const runInTransaction = vi.fn((work: () => Promise<unknown>) => work());
    tables.findByIdForUpdate.mockResolvedValue(makeTable());
    orders.exists.mockResolvedValue(false);
    bills.findOpenByTableForUpdate.mockResolvedValue(null);
    products.findOrderableVariations.mockResolvedValue([VARIATION]);

    return {
        tables,
        bills,
        orders,
        products,
        runInTransaction,
        sut: new CreateOrderUseCase(tables, bills, orders, products, {
            runInTransaction: runInTransaction as never,
        }),
    };
}

describe('CreateOrderUseCase', () => {
    it('abre a comanda em nome do garçom e copia nome, preço e destino para os itens', async () => {
        const { sut, bills, orders, products, runInTransaction } = setup();

        await expect(sut.execute(INPUT)).resolves.toEqual({ created: true });

        const [bill] = bills.save.mock.calls[0];
        const [order] = orders.save.mock.calls[0];
        expect(bill).toMatchObject({
            tableId: 'mesa-1',
            waiterId: 'garcom-2',
            status: 'OPEN',
        });
        expect(order).toMatchObject({
            id: 'pedido-1',
            billId: bill.id,
            waiterId: 'garcom-2',
        });
        const copied = {
            productName: 'Batata frita',
            variationName: 'Única',
            unitPriceCents: 3500,
            destination: 'KITCHEN',
            status: 'PENDING',
        };
        expect(order.items).toMatchObject([
            { ...copied, quantity: 2, note: 'sem sal' },
            { ...copied, quantity: 1, note: null },
        ]);
        expect(products.findOrderableVariations).toHaveBeenCalledWith(
            ['variacao-1'],
            ESTABLISHMENT_ID,
        );
        expect(runInTransaction).toHaveBeenCalledTimes(1);
    });

    it('usa a comanda já aberta na mesa, mesmo aberta por outro garçom', async () => {
        const { sut, bills, orders } = setup();
        bills.findOpenByTableForUpdate.mockResolvedValue(makeBill());

        await sut.execute(INPUT);

        expect(bills.save).not.toHaveBeenCalled();
        expect(orders.save.mock.calls[0][0].billId).toBe('comanda-1');
    });

    it('não grava nada ao receber de novo o mesmo id', async () => {
        const { sut, bills, orders } = setup();
        orders.exists.mockResolvedValue(true);

        await expect(sut.execute(INPUT)).resolves.toEqual({ created: false });
        expect(bills.findOpenByTableForUpdate).not.toHaveBeenCalled();
        expect(orders.save).not.toHaveBeenCalled();
    });

    it('recusa mesa inativa ou de outro estabelecimento', async () => {
        for (const table of [null, makeTable({ active: false })]) {
            const { sut, tables, orders } = setup();
            tables.findByIdForUpdate.mockResolvedValue(table);

            await expect(sut.execute(INPUT)).rejects.toThrow(
                'Mesa não encontrada',
            );
            expect(orders.save).not.toHaveBeenCalled();
        }
    });

    it.each<[string, Partial<IOrderableVariation>, string]>([
        [
            'sem preço',
            { priceCents: null },
            'Batata frita (Única) está sem preço',
        ],
        ['em falta', { productAvailable: false }, 'Batata frita está em falta'],
        [
            'de produto inativo',
            { productActive: false },
            'Batata frita está fora do cardápio',
        ],
        [
            'de categoria inativa',
            { categoryActive: false },
            'Batata frita está fora do cardápio',
        ],
        [
            'inativa',
            { variationActive: false },
            'Batata frita (Única) está fora do cardápio',
        ],
    ])(
        'recusa o pedido inteiro com variação %s',
        async (_case, change, message) => {
            const { sut, products, orders } = setup();
            products.findOrderableVariations.mockResolvedValue([
                { ...VARIATION, ...change },
            ]);

            await expect(sut.execute(INPUT)).rejects.toThrow(
                `Pedido recusado: ${message}`,
            );
            expect(orders.save).not.toHaveBeenCalled();
        },
    );

    it('recusa variação de outro estabelecimento', async () => {
        const { sut, products, orders } = setup();
        products.findOrderableVariations.mockResolvedValue([]);

        await expect(sut.execute(INPUT)).rejects.toThrow(
            'O pedido tem um produto que não existe no cardápio',
        );
        expect(orders.save).not.toHaveBeenCalled();
    });
});
