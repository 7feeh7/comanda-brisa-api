import { describe, expect, it } from 'vitest';
import type { IOrdersRepository } from '@/repositories/IOrdersRepository';
import { ESTABLISHMENT_ID, makeOrderItem } from '@/tests/factories';
import { mockOf } from '@/tests/mocks';
import { GetOrderUseCase } from './GetOrderUseCase';

const INPUT = { id: 'pedido-1', establishmentId: ESTABLISHMENT_ID };

describe('GetOrderUseCase', () => {
    it('devolve mesa, garçom, itens e o status calculado dos itens', async () => {
        const orders = mockOf<IOrdersRepository>();
        orders.findDetails.mockResolvedValue({
            id: 'pedido-1',
            billId: 'comanda-1',
            createdAt: new Date('2026-12-23T15:00:00Z'),
            waiter: { id: 'garcom-1', name: 'Ana' },
            table: { id: 'mesa-1', identifier: '7' },
            items: [
                makeOrderItem({ status: 'READY', unitPriceCents: 1999 }),
                makeOrderItem({ status: 'PENDING' }, 'item-2'),
            ],
        });

        const result = await new GetOrderUseCase(orders).execute(INPUT);

        expect(result).toMatchObject({
            id: 'pedido-1',
            billId: 'comanda-1',
            createdAt: '2026-12-23T15:00:00.000Z',
            waiter: { id: 'garcom-1', name: 'Ana' },
            table: { id: 'mesa-1', identifier: '7' },
            status: 'IN_PROGRESS',
        });
        expect(result.items[0].unitPrice).toBe(19.99);
    });

    it('responde não encontrado para id de outro estabelecimento', async () => {
        const orders = mockOf<IOrdersRepository>();
        orders.findDetails.mockResolvedValue(null);

        await expect(
            new GetOrderUseCase(orders).execute(INPUT),
        ).rejects.toThrow('Pedido não encontrado');
    });
});
