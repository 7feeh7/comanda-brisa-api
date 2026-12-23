import { describe, expect, it } from 'vitest';
import type { IOrderItemProps } from '@/entities/OrderItem';
import { ForbiddenError } from '@/errors/ForbiddenError';
import type { IOrderItemsRepository } from '@/repositories/IOrderItemsRepository';
import { ESTABLISHMENT_ID, makeOrderItem } from '@/tests/factories';
import { makeTransactionProvider, mockOf } from '@/tests/mocks';
import { DeliverOrderItemsUseCase } from './DeliverOrderItemsUseCase';

function found(
    id: string,
    props: Partial<IOrderItemProps>,
    billStatus: 'OPEN' | 'CLOSED' = 'OPEN',
) {
    return { item: makeOrderItem(props, id), billId: 'comanda-1', billStatus };
}

const READY = found('pronto', { status: 'READY' });
const DIRECT = found('direto', { destination: 'DIRECT' });
const PENDING = found('pendente', {});
const DELIVERED = found('entregue', { status: 'DELIVERED' });

function setup(items: ReturnType<typeof found>[]) {
    const orderItems = mockOf<IOrderItemsRepository>();
    orderItems.findManyForUpdate.mockResolvedValue(items);
    orderItems.changeStatus.mockResolvedValue(true);

    return {
        orderItems,
        sut: new DeliverOrderItemsUseCase(
            orderItems,
            makeTransactionProvider(),
        ),
    };
}

function inputOf(...ids: string[]) {
    return {
        ids,
        employeeId: 'garcom-2',
        establishmentId: ESTABLISHMENT_ID,
        role: 'WAITER' as const,
    };
}

describe('DeliverOrderItemsUseCase', () => {
    it('entrega item READY e item DIRECT em PENDING, registrando quem entregou', async () => {
        const { sut, orderItems } = setup([READY, DIRECT]);

        await sut.execute(inputOf('pronto', 'direto'));

        expect(
            orderItems.changeStatus.mock.calls.map(([change]) => [
                change.id,
                change.from,
                change.to,
                change.employeeId,
            ]),
        ).toEqual([
            ['pronto', 'READY', 'DELIVERED', 'garcom-2'],
            ['direto', 'PENDING', 'DELIVERED', 'garcom-2'],
        ]);
    });

    it('não altera item já entregue nem conta ids repetidos', async () => {
        const { sut, orderItems } = setup([DELIVERED]);

        await sut.execute(inputOf('entregue', 'entregue'));

        expect(orderItems.findManyForUpdate).toHaveBeenCalledWith(
            ['entregue'],
            ESTABLISHMENT_ID,
        );
        expect(orderItems.changeStatus).not.toHaveBeenCalled();
    });

    it('não entrega nada e lista os recusados quando um item não pode ser entregue', async () => {
        const closed = found('fechada', { status: 'READY' }, 'CLOSED');
        const { sut, orderItems } = setup([READY, PENDING, closed]);

        await expect(
            sut.execute(inputOf('pronto', 'pendente', 'fechada')),
        ).rejects.toThrow(
            'Itens que não podem ser entregues: pendente, fechada',
        );
        expect(orderItems.changeStatus).not.toHaveBeenCalled();
    });

    it('responde não encontrado quando um item é de outro estabelecimento', async () => {
        const { sut, orderItems } = setup([READY]);

        await expect(
            sut.execute(inputOf('pronto', 'de-outra-barraca')),
        ).rejects.toThrow('Itens não encontrados: de-outra-barraca');
        expect(orderItems.changeStatus).not.toHaveBeenCalled();
    });

    it('recusa o perfil cozinha', async () => {
        const { sut } = setup([READY]);

        await expect(
            sut.execute({ ...inputOf('pronto'), role: 'KITCHEN' }),
        ).rejects.toThrow(ForbiddenError);
    });
});
