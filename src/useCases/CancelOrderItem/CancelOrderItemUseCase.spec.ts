import { describe, expect, it } from 'vitest';
import type { EmployeeRole } from '@/entities/Employee';
import type { IOrderItemProps, OrderItemStatus } from '@/entities/OrderItem';
import { ForbiddenError } from '@/errors/ForbiddenError';
import type { IBillsRepository } from '@/repositories/IBillsRepository';
import type { IOrderItemsRepository } from '@/repositories/IOrderItemsRepository';
import type { IPaymentsRepository } from '@/repositories/IPaymentsRepository';
import {
    ESTABLISHMENT_ID,
    makeBill,
    makeOrderItem,
    makePaymentDetails,
} from '@/tests/factories';
import { makeTransactionProvider, mockOf } from '@/tests/mocks';
import { CancelOrderItemUseCase } from './CancelOrderItemUseCase';

const INPUT = {
    id: 'item-1',
    reason: 'acabou o peixe',
    employeeId: 'funcionario-9',
    establishmentId: ESTABLISHMENT_ID,
    role: 'WAITER' as EmployeeRole,
};

function found(props: Partial<IOrderItemProps> = {}) {
    return {
        item: makeOrderItem(props),
        billId: 'comanda-1',
        billStatus: 'OPEN' as const,
    };
}

function setup(props: Partial<IOrderItemProps> = {}) {
    const orderItems = mockOf<IOrderItemsRepository>();
    const bills = mockOf<IBillsRepository>();
    const payments = mockOf<IPaymentsRepository>();
    orderItems.findById.mockResolvedValue(found(props));
    orderItems.listByBill.mockResolvedValue([
        makeOrderItem(props),
        makeOrderItem({ unitPriceCents: 4000 }, 'item-2'),
    ]);
    orderItems.changeStatus.mockResolvedValue(true);
    bills.findByIdForUpdate.mockResolvedValue(makeBill());
    payments.listByBill.mockResolvedValue([]);

    return {
        orderItems,
        bills,
        payments,
        sut: new CancelOrderItemUseCase(
            orderItems,
            bills,
            payments,
            makeTransactionProvider(),
        ),
    };
}

describe('CancelOrderItemUseCase', () => {
    it('trava a comanda e grava motivo e quem cancelou', async () => {
        const { sut, orderItems, bills } = setup();

        await sut.execute(INPUT);

        expect(bills.findByIdForUpdate).toHaveBeenCalledWith(
            'comanda-1',
            ESTABLISHMENT_ID,
        );
        expect(orderItems.changeStatus).toHaveBeenCalledWith({
            id: 'item-1',
            establishmentId: ESTABLISHMENT_ID,
            employeeId: 'funcionario-9',
            from: 'PENDING',
            to: 'CANCELED',
            changedAt: expect.any(Date),
            cancellationReason: 'acabou o peixe',
        });
    });

    it.each<[EmployeeRole, OrderItemStatus]>([
        ['KITCHEN', 'PREPARING'],
        ['OWNER', 'READY'],
        ['OWNER', 'DELIVERED'],
    ])('%s cancela item em %s', async (role, status) => {
        const { sut, orderItems } = setup({ status });

        await sut.execute({ ...INPUT, role });

        expect(orderItems.changeStatus.mock.calls[0][0].from).toBe(status);
    });

    it.each<[EmployeeRole, Partial<IOrderItemProps>]>([
        ['WAITER', { status: 'PREPARING' }],
        ['KITCHEN', { status: 'READY' }],
        ['KITCHEN', { destination: 'DIRECT' }],
    ])('recusa %s cancelar %j', async (role, props) => {
        const { sut, orderItems } = setup(props);

        await expect(sut.execute({ ...INPUT, role })).rejects.toThrow(
            ForbiddenError,
        );
        expect(orderItems.changeStatus).not.toHaveBeenCalled();
    });

    it('decide pelo status lido depois da trava da comanda', async () => {
        const { sut, orderItems } = setup();
        orderItems.findById
            .mockResolvedValueOnce(found())
            .mockResolvedValueOnce(found({ status: 'PREPARING' }));

        await expect(sut.execute(INPUT)).rejects.toThrow(ForbiddenError);
    });

    it('não altera item já cancelado', async () => {
        const { sut, orderItems } = setup({ status: 'CANCELED' });

        await sut.execute(INPUT);

        expect(orderItems.changeStatus).not.toHaveBeenCalled();
    });

    it('recusa item de comanda fechada', async () => {
        const { sut, bills } = setup();
        bills.findByIdForUpdate.mockResolvedValue(
            makeBill({ status: 'CLOSED' }),
        );

        await expect(sut.execute(INPUT)).rejects.toThrow(
            'A comanda não está aberta',
        );
    });

    it('recusa cancelamento que deixaria o consumo menor que o valor pago', async () => {
        const { sut, orderItems, payments } = setup();
        payments.listByBill.mockResolvedValue([
            makePaymentDetails({ amountCents: 4001 }),
        ]);

        await expect(sut.execute(INPUT)).rejects.toThrow(
            'Cancele antes o pagamento',
        );
        expect(orderItems.changeStatus).not.toHaveBeenCalled();
    });

    it('aceita cancelamento que deixa o consumo igual ao valor pago', async () => {
        const { sut, orderItems, payments } = setup();
        payments.listByBill.mockResolvedValue([
            makePaymentDetails({ amountCents: 4000 }),
        ]);

        await sut.execute(INPUT);

        expect(orderItems.changeStatus).toHaveBeenCalledTimes(1);
    });

    it('responde não encontrado para item de outro estabelecimento', async () => {
        const { sut, orderItems } = setup();
        orderItems.findById.mockResolvedValue(null);

        await expect(sut.execute(INPUT)).rejects.toThrow('Item não encontrado');
    });
});
