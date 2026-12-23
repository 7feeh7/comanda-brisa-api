import { describe, expect, it } from 'vitest';
import type { IOrderItemProps } from '@/entities/OrderItem';
import { ConflictError } from '@/errors/ConflictError';
import { ForbiddenError } from '@/errors/ForbiddenError';
import { NotFoundError } from '@/errors/NotFoundError';
import { ValidationError } from '@/errors/ValidationError';
import type { IOrderItemsRepository } from '@/repositories/IOrderItemsRepository';
import { ESTABLISHMENT_ID, makeOrderItem } from '@/tests/factories';
import { mockOf } from '@/tests/mocks';
import { StartOrderItemPreparationUseCase } from './StartOrderItemPreparationUseCase';

const INPUT = {
    id: 'item-1',
    establishmentId: ESTABLISHMENT_ID,
    employeeId: 'cozinha-1',
    role: 'KITCHEN',
} as const;

function found(
    props: Partial<IOrderItemProps> = {},
    billStatus: 'OPEN' | 'CLOSED' = 'OPEN',
) {
    return { item: makeOrderItem(props), billId: 'comanda-1', billStatus };
}

function setup() {
    const orderItems = mockOf<IOrderItemsRepository>();
    orderItems.findById.mockResolvedValue(found());
    orderItems.changeStatus.mockResolvedValue(true);

    return {
        orderItems,
        sut: new StartOrderItemPreparationUseCase(orderItems),
    };
}

describe('StartOrderItemPreparationUseCase', () => {
    it('muda de PENDING para PREPARING com atualização condicional', async () => {
        const { sut, orderItems } = setup();

        await sut.execute(INPUT);

        expect(orderItems.changeStatus).toHaveBeenCalledWith({
            id: 'item-1',
            establishmentId: ESTABLISHMENT_ID,
            employeeId: 'cozinha-1',
            from: 'PENDING',
            to: 'PREPARING',
            changedAt: expect.any(Date),
        });
    });

    it('não altera item que já está em preparo', async () => {
        const { sut, orderItems } = setup();
        orderItems.findById.mockResolvedValue(found({ status: 'PREPARING' }));

        await sut.execute(INPUT);

        expect(orderItems.changeStatus).not.toHaveBeenCalled();
    });

    it.each([
        ['item DIRECT', found({ destination: 'DIRECT' }), ValidationError],
        ['item já pronto', found({ status: 'READY' }), ConflictError],
        ['item de comanda fechada', found({}, 'CLOSED'), ConflictError],
        ['item de outro estabelecimento', null, NotFoundError],
    ])('recusa %s', async (_case, item, error) => {
        const { sut, orderItems } = setup();
        orderItems.findById.mockResolvedValue(item);

        await expect(sut.execute(INPUT)).rejects.toThrow(error);
        expect(orderItems.changeStatus).not.toHaveBeenCalled();
    });

    it('recusa o perfil garçom', async () => {
        await expect(
            setup().sut.execute({ ...INPUT, role: 'WAITER' }),
        ).rejects.toThrow(ForbiddenError);
    });

    it('aceita quando outro aparelho fez a mesma mudança primeiro', async () => {
        const { sut, orderItems } = setup();
        orderItems.changeStatus.mockResolvedValue(false);
        orderItems.findById
            .mockResolvedValueOnce(found())
            .mockResolvedValueOnce(found({ status: 'PREPARING' }));

        await expect(sut.execute(INPUT)).resolves.toBeUndefined();
    });

    it('recusa quando o item foi cancelado no meio do caminho', async () => {
        const { sut, orderItems } = setup();
        orderItems.changeStatus.mockResolvedValue(false);
        orderItems.findById
            .mockResolvedValueOnce(found())
            .mockResolvedValueOnce(found({ status: 'CANCELED' }));

        await expect(sut.execute(INPUT)).rejects.toThrow(
            'O item mudou de status. Atualize a tela.',
        );
    });
});
