import { describe, expect, it } from 'vitest';
import type { IOrderItemProps } from '@/entities/OrderItem';
import { ConflictError } from '@/errors/ConflictError';
import { NotFoundError } from '@/errors/NotFoundError';
import { ValidationError } from '@/errors/ValidationError';
import type { IOrderItemsRepository } from '@/repositories/IOrderItemsRepository';
import { ESTABLISHMENT_ID, makeOrderItem } from '@/tests/factories';
import { mockOf } from '@/tests/mocks';
import { MarkOrderItemReadyUseCase } from './MarkOrderItemReadyUseCase';

const INPUT = {
    id: 'item-1',
    establishmentId: ESTABLISHMENT_ID,
    employeeId: 'cozinha-1',
    role: 'KITCHEN',
} as const;

function found(props: Partial<IOrderItemProps>) {
    return {
        item: makeOrderItem(props),
        billId: 'comanda-1',
        billStatus: 'OPEN' as const,
    };
}

function setup() {
    const orderItems = mockOf<IOrderItemsRepository>();
    orderItems.findById.mockResolvedValue(found({ status: 'PREPARING' }));
    orderItems.changeStatus.mockResolvedValue(true);

    return { orderItems, sut: new MarkOrderItemReadyUseCase(orderItems) };
}

describe('MarkOrderItemReadyUseCase', () => {
    it('muda de PREPARING para READY', async () => {
        const { sut, orderItems } = setup();

        await sut.execute(INPUT);

        expect(orderItems.changeStatus.mock.calls[0][0]).toMatchObject({
            from: 'PREPARING',
            to: 'READY',
        });
    });

    it('não altera item que já está pronto', async () => {
        const { sut, orderItems } = setup();
        orderItems.findById.mockResolvedValue(found({ status: 'READY' }));

        await sut.execute(INPUT);

        expect(orderItems.changeStatus).not.toHaveBeenCalled();
    });

    it.each([
        ['item DIRECT', found({ destination: 'DIRECT' }), ValidationError],
        ['item PENDING', found({ status: 'PENDING' }), ConflictError],
        ['item de outro estabelecimento', null, NotFoundError],
    ])('recusa %s', async (_case, item, error) => {
        const { sut, orderItems } = setup();
        orderItems.findById.mockResolvedValue(item);

        await expect(sut.execute(INPUT)).rejects.toThrow(error);
        expect(orderItems.changeStatus).not.toHaveBeenCalled();
    });
});
