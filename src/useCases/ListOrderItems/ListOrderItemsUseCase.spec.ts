import { describe, expect, it } from 'vitest';
import type { IOrderItemsRepository } from '@/repositories/IOrderItemsRepository';
import { ESTABLISHMENT_ID, makeOrderItem } from '@/tests/factories';
import { mockOf } from '@/tests/mocks';
import { ListOrderItemsUseCase } from './ListOrderItemsUseCase';

function setup() {
    const orderItems = mockOf<IOrderItemsRepository>();
    orderItems.listFromOpenBills.mockResolvedValue([]);

    return { orderItems, sut: new ListOrderItemsUseCase(orderItems) };
}

describe('ListOrderItemsUseCase', () => {
    it('repassa os filtros combinados com o limite de 200 itens', async () => {
        const { sut, orderItems } = setup();

        await sut.execute({
            establishmentId: ESTABLISHMENT_ID,
            role: 'WAITER',
            status: ['CANCELED'],
            destination: ['DIRECT'],
            updatedSince: '2026-12-23T12:00:00-03:00',
        });

        expect(orderItems.listFromOpenBills).toHaveBeenCalledWith(
            ESTABLISHMENT_ID,
            {
                statuses: ['CANCELED'],
                destinations: ['DIRECT'],
                updatedSince: new Date('2026-12-23T15:00:00Z'),
                limit: 200,
            },
        );
    });

    it.each([
        [undefined, ['COUNTER', 'KITCHEN']],
        [['DIRECT', 'KITCHEN'], ['KITCHEN']],
        [['DIRECT'], []],
    ] as const)(
        'nunca busca DIRECT para a cozinha, mesmo pedindo %j',
        async (destination, expected) => {
            const { sut, orderItems } = setup();

            await sut.execute({
                establishmentId: ESTABLISHMENT_ID,
                role: 'KITCHEN',
                destination: destination ? [...destination] : undefined,
            });

            expect(
                orderItems.listFromOpenBills.mock.calls[0][1].destinations,
            ).toEqual(expected);
        },
    );

    it('devolve o item com mesa, garçom e quem cancelou', async () => {
        const { sut, orderItems } = setup();
        orderItems.listFromOpenBills.mockResolvedValue([
            {
                item: makeOrderItem({
                    status: 'CANCELED',
                    canceledAt: new Date('2026-12-23T15:10:00Z'),
                    cancellationReason: 'acabou o peixe',
                }),
                orderId: 'pedido-1',
                billId: 'comanda-1',
                tableIdentifier: '7',
                waiterName: 'Ana',
                canceledByName: 'Cozinha',
                createdAt: new Date('2026-12-23T15:00:00Z'),
                updatedAt: new Date('2026-12-23T15:10:00Z'),
            },
        ]);

        const [item] = await sut.execute({
            establishmentId: ESTABLISHMENT_ID,
            role: 'OWNER',
        });

        expect(item).toMatchObject({
            id: 'item-1',
            orderId: 'pedido-1',
            billId: 'comanda-1',
            tableIdentifier: '7',
            waiterName: 'Ana',
            createdAt: '2026-12-23T15:00:00.000Z',
            updatedAt: '2026-12-23T15:10:00.000Z',
            canceledAt: '2026-12-23T15:10:00.000Z',
            cancellationReason: 'acabou o peixe',
            canceledByName: 'Cozinha',
        });
    });
});
