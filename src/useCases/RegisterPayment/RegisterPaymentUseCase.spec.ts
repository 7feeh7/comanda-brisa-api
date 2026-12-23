import { describe, expect, it } from 'vitest';
import type { IBillsRepository } from '@/repositories/IBillsRepository';
import type { IEstablishmentsRepository } from '@/repositories/IEstablishmentsRepository';
import type { IOrderItemsRepository } from '@/repositories/IOrderItemsRepository';
import type { IPaymentsRepository } from '@/repositories/IPaymentsRepository';
import {
    ESTABLISHMENT_ID,
    makeBill,
    makeEstablishment,
    makeOrderItem,
    makePaymentDetails,
} from '@/tests/factories';
import { makeTransactionProvider, mockOf } from '@/tests/mocks';
import { RegisterPaymentUseCase } from './RegisterPaymentUseCase';

const PIX = {
    id: 'pagamento-9',
    billId: 'comanda-1',
    employeeId: 'garcom-2',
    establishmentId: ESTABLISHMENT_ID,
    method: 'PIX',
    amount: 100,
    includeServiceFee: false,
} as const;

const CASH = { ...PIX, method: 'CASH', amountReceived: 100 } as const;

function setup() {
    const bills = mockOf<IBillsRepository>();
    const orderItems = mockOf<IOrderItemsRepository>();
    const payments = mockOf<IPaymentsRepository>();
    const establishments = mockOf<IEstablishmentsRepository>();
    bills.findByIdForUpdate.mockResolvedValue(makeBill());
    orderItems.listByBill.mockResolvedValue([makeOrderItem()]);
    payments.findById.mockResolvedValue(null);
    payments.listByBill.mockResolvedValue([]);
    establishments.findById.mockResolvedValue(makeEstablishment());

    return {
        bills,
        payments,
        sut: new RegisterPaymentUseCase(
            bills,
            orderItems,
            payments,
            establishments,
            makeTransactionProvider(),
        ),
    };
}

describe('RegisterPaymentUseCase', () => {
    it('registra o pagamento total em Pix, sem valor recebido nem troco', async () => {
        const { sut, payments } = setup();

        await expect(sut.execute(PIX)).resolves.toEqual({ created: true });
        expect(payments.save.mock.calls[0][0]).toMatchObject({
            id: 'pagamento-9',
            billId: 'comanda-1',
            method: 'PIX',
            amountCents: 10000,
            serviceFeeCents: 0,
            amountReceivedCents: null,
            changeAmountCents: null,
            receivedByEmployeeId: 'garcom-2',
            paidAt: expect.any(Date),
        });
    });

    it('calcula a taxa de serviço de um pagamento parcial', async () => {
        const { sut, payments } = setup();

        await sut.execute({ ...PIX, amount: 60, includeServiceFee: true });

        expect(payments.save.mock.calls[0][0]).toMatchObject({
            amountCents: 6000,
            serviceFeeCents: 600,
        });
    });

    it('recusa valor acima do restante, descontando o que já foi pago', async () => {
        const { sut, payments } = setup();
        payments.listByBill.mockResolvedValue([
            makePaymentDetails({ amountCents: 6000 }),
        ]);

        await expect(sut.execute({ ...PIX, amount: 40.01 })).rejects.toThrow(
            'O valor do pagamento é maior que o restante da comanda',
        );
        await expect(sut.execute({ ...PIX, amount: 40 })).resolves.toEqual({
            created: true,
        });
    });

    it('calcula o troco em dinheiro sobre o valor com a taxa', async () => {
        const { sut, payments } = setup();

        await sut.execute({
            ...CASH,
            amount: 40,
            includeServiceFee: true,
            amountReceived: 50,
        });

        expect(payments.save.mock.calls[0][0]).toMatchObject({
            serviceFeeCents: 400,
            amountReceivedCents: 5000,
            changeAmountCents: 600,
        });
    });

    it('recusa dinheiro sem valor recebido ou com valor insuficiente', async () => {
        const { sut, payments } = setup();

        await expect(
            sut.execute({ ...CASH, amountReceived: null }),
        ).rejects.toThrow('Informe o valor recebido');
        await expect(
            sut.execute({ ...CASH, includeServiceFee: true }),
        ).rejects.toThrow('O valor recebido é menor que o total');
        expect(payments.save).not.toHaveBeenCalled();
    });

    it.each(['PIX', 'CARD'] as const)(
        'recusa valor recebido em %s',
        async (method) => {
            await expect(
                setup().sut.execute({ ...PIX, method, amountReceived: 100 }),
            ).rejects.toThrow('O valor recebido só é aceito');
        },
    );

    it('não grava de novo o mesmo id, mesmo com a comanda já fechada', async () => {
        const { sut, bills, payments } = setup();
        bills.findByIdForUpdate.mockResolvedValue(
            makeBill({ status: 'CLOSED' }),
        );
        payments.findById.mockResolvedValue(makePaymentDetails().payment);

        await expect(sut.execute(PIX)).resolves.toEqual({ created: false });
        expect(payments.save).not.toHaveBeenCalled();
    });

    it('recusa id já usado em outra comanda', async () => {
        const { sut, payments } = setup();
        payments.findById.mockResolvedValue(
            makePaymentDetails({ billId: 'comanda-2' }).payment,
        );

        await expect(sut.execute(PIX)).rejects.toThrow(
            'já foi usado em outra comanda',
        );
    });

    it('recusa comanda fechada e comanda de outro estabelecimento', async () => {
        const { sut, bills } = setup();
        bills.findByIdForUpdate.mockResolvedValueOnce(
            makeBill({ status: 'CLOSED' }),
        );
        await expect(sut.execute(PIX)).rejects.toThrow(
            'A comanda não está aberta',
        );

        bills.findByIdForUpdate.mockResolvedValueOnce(null);
        await expect(sut.execute(PIX)).rejects.toThrow(
            'Comanda não encontrada',
        );
    });
});
