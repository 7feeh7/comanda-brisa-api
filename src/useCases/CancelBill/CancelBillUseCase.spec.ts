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
import { CancelBillUseCase } from './CancelBillUseCase';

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
        makeOrderItem({ status: 'CANCELED' }),
    ]);
    payments.listByBill.mockResolvedValue([
        makePaymentDetails({ canceledAt: new Date() }),
    ]);

    return {
        bills,
        orderItems,
        payments,
        sut: new CancelBillUseCase(
            bills,
            orderItems,
            payments,
            makeTransactionProvider(),
        ),
    };
}

describe('CancelBillUseCase', () => {
    it('cancela a comanda só com itens e pagamentos cancelados', async () => {
        const { sut, bills } = setup();

        await sut.execute(INPUT);

        expect(bills.update.mock.calls[0][0]).toMatchObject({
            status: 'CANCELED',
            closedAt: expect.any(Date),
            closedByEmployeeId: 'garcom-2',
        });
    });

    it('recusa comanda com item ativo, mesmo já entregue', async () => {
        const { sut, bills, orderItems } = setup();
        orderItems.listByBill.mockResolvedValue([
            makeOrderItem({ status: 'DELIVERED' }),
        ]);

        await expect(sut.execute(INPUT)).rejects.toThrow(
            'A comanda tem item não cancelado',
        );
        expect(bills.update).not.toHaveBeenCalled();
    });

    it('recusa comanda com pagamento não cancelado', async () => {
        const { sut, payments } = setup();
        payments.listByBill.mockResolvedValue([makePaymentDetails()]);

        await expect(sut.execute(INPUT)).rejects.toThrow(
            'A comanda tem pagamento registrado',
        );
    });

    it('recusa comanda já fechada', async () => {
        const { sut, bills } = setup();
        bills.findByIdForUpdate.mockResolvedValue(
            makeBill({ status: 'CLOSED' }),
        );

        await expect(sut.execute(INPUT)).rejects.toThrow(
            'A comanda não está aberta',
        );
    });
});
