import { describe, expect, it } from 'vitest';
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
import { CloseBillUseCase } from './CloseBillUseCase';

const INPUT = {
    id: 'comanda-1',
    employeeId: 'garcom-2',
    establishmentId: ESTABLISHMENT_ID,
};

function setup() {
    const bills = mockOf<IBillsRepository>();
    const orderItems = mockOf<IOrderItemsRepository>();
    const payments = mockOf<IPaymentsRepository>();
    bills.findByIdForUpdate.mockResolvedValue(makeBill());
    orderItems.listByBill.mockResolvedValue([
        makeOrderItem({ status: 'DELIVERED' }),
        makeOrderItem({ status: 'CANCELED' }, 'item-2'),
    ]);
    payments.listByBill.mockResolvedValue([makePaymentDetails()]);

    return {
        bills,
        orderItems,
        payments,
        sut: new CloseBillUseCase(
            bills,
            orderItems,
            payments,
            makeTransactionProvider(),
        ),
    };
}

describe('CloseBillUseCase', () => {
    it('fecha a comanda entregue e paga, registrando quem fechou', async () => {
        const { sut, bills } = setup();

        await sut.execute(INPUT);

        expect(bills.update.mock.calls[0][0]).toMatchObject({
            status: 'CLOSED',
            closedAt: expect.any(Date),
            closedByEmployeeId: 'garcom-2',
        });
    });

    it.each(['CLOSED', 'CANCELED'] as const)(
        'recusa comanda %s',
        async (status) => {
            const { sut, bills } = setup();
            bills.findByIdForUpdate.mockResolvedValue(makeBill({ status }));

            await expect(sut.execute(INPUT)).rejects.toThrow(
                'A comanda não está aberta',
            );
        },
    );

    it.each(['PENDING', 'PREPARING', 'READY'] as const)(
        'recusa comanda com item %s, dizendo qual',
        async (status) => {
            const { sut, bills, orderItems } = setup();
            orderItems.listByBill.mockResolvedValue([
                makeOrderItem({ status }),
            ]);

            await expect(sut.execute(INPUT)).rejects.toThrow(
                'Há item não entregue: Batata frita',
            );
            expect(bills.update).not.toHaveBeenCalled();
        },
    );

    it('recusa comanda sem consumo', async () => {
        const { sut, orderItems, payments } = setup();
        orderItems.listByBill.mockResolvedValue([
            makeOrderItem({ status: 'CANCELED' }),
        ]);
        payments.listByBill.mockResolvedValue([]);

        await expect(sut.execute(INPUT)).rejects.toThrow(
            'A comanda não tem consumo',
        );
    });

    it('recusa comanda com valor a pagar, dizendo quanto falta', async () => {
        const { sut, payments } = setup();
        payments.listByBill.mockResolvedValue([
            makePaymentDetails({ amountCents: 6050 }),
        ]);

        await expect(sut.execute(INPUT)).rejects.toThrow(
            'Falta pagar R$ 39,50 da comanda',
        );
    });

    it('responde não encontrado para comanda de outro estabelecimento', async () => {
        const { sut, bills } = setup();
        bills.findByIdForUpdate.mockResolvedValue(null);

        await expect(sut.execute(INPUT)).rejects.toThrow(
            'Comanda não encontrada',
        );
    });
});
