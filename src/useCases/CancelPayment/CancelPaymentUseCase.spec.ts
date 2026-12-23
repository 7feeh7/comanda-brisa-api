import { describe, expect, it } from 'vitest';
import type { IBillsRepository } from '@/repositories/IBillsRepository';
import type { IPaymentsRepository } from '@/repositories/IPaymentsRepository';
import {
    ESTABLISHMENT_ID,
    makeBill,
    makePaymentDetails,
} from '@/tests/factories';
import { makeTransactionProvider, mockOf } from '@/tests/mocks';
import { CancelPaymentUseCase } from './CancelPaymentUseCase';

const INPUT = {
    id: 'comanda-1',
    paymentId: 'pagamento-1',
    employeeId: 'dono-1',
    establishmentId: ESTABLISHMENT_ID,
};

function setup() {
    const bills = mockOf<IBillsRepository>();
    const payments = mockOf<IPaymentsRepository>();
    bills.findByIdForUpdate.mockResolvedValue(makeBill());
    payments.findById.mockResolvedValue(makePaymentDetails().payment);

    return {
        bills,
        payments,
        sut: new CancelPaymentUseCase(
            bills,
            payments,
            makeTransactionProvider(),
        ),
    };
}

describe('CancelPaymentUseCase', () => {
    it('grava quando e quem cancelou', async () => {
        const { sut, payments } = setup();

        await sut.execute(INPUT);

        expect(payments.saveCancellation.mock.calls[0][0]).toMatchObject({
            id: 'pagamento-1',
            canceledAt: expect.any(Date),
            canceledByEmployeeId: 'dono-1',
        });
    });

    it('não altera pagamento já cancelado', async () => {
        const { sut, payments } = setup();
        payments.findById.mockResolvedValue(
            makePaymentDetails({ canceledAt: new Date() }).payment,
        );

        await sut.execute(INPUT);

        expect(payments.saveCancellation).not.toHaveBeenCalled();
    });

    it('recusa comanda fechada', async () => {
        const { sut, bills } = setup();
        bills.findByIdForUpdate.mockResolvedValue(
            makeBill({ status: 'CLOSED' }),
        );

        await expect(sut.execute(INPUT)).rejects.toThrow(
            'A comanda não está aberta',
        );
    });

    it('responde não encontrado para pagamento inexistente ou de outra comanda', async () => {
        for (const payment of [
            null,
            makePaymentDetails({ billId: 'comanda-2' }).payment,
        ]) {
            const { sut, payments } = setup();
            payments.findById.mockResolvedValue(payment);

            await expect(sut.execute(INPUT)).rejects.toThrow(
                'Pagamento não encontrado',
            );
        }
    });
});
