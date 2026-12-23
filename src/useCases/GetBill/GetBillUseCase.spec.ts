import { describe, expect, it } from 'vitest';
import type { IBillsRepository } from '@/repositories/IBillsRepository';
import type { IEstablishmentsRepository } from '@/repositories/IEstablishmentsRepository';
import type { IOrdersRepository } from '@/repositories/IOrdersRepository';
import type { IPaymentsRepository } from '@/repositories/IPaymentsRepository';
import {
    ESTABLISHMENT_ID,
    makeBill,
    makeEstablishment,
    makeOrderItem,
    makePaymentDetails,
} from '@/tests/factories';
import { mockOf } from '@/tests/mocks';
import { GetBillUseCase } from './GetBillUseCase';

const INPUT = { id: 'comanda-1', establishmentId: ESTABLISHMENT_ID };

function setup() {
    const bills = mockOf<IBillsRepository>();
    const orders = mockOf<IOrdersRepository>();
    const payments = mockOf<IPaymentsRepository>();
    const establishments = mockOf<IEstablishmentsRepository>();
    bills.findDetails.mockResolvedValue({
        bill: makeBill(),
        table: { id: 'mesa-1', identifier: '7' },
        waiter: { id: 'garcom-1', name: 'Ana' },
        closedBy: null,
    });
    orders.listByBill.mockResolvedValue([
        {
            id: 'pedido-1',
            createdAt: new Date('2026-12-23T15:00:00Z'),
            waiter: { id: 'garcom-1', name: 'Ana' },
            items: [
                makeOrderItem(),
                makeOrderItem({ status: 'CANCELED' }, 'item-2'),
            ],
        },
    ]);
    payments.listByBill.mockResolvedValue([]);
    establishments.findById.mockResolvedValue(makeEstablishment());

    return {
        bills,
        payments,
        sut: new GetBillUseCase(bills, orders, payments, establishments),
    };
}

describe('GetBillUseCase', () => {
    it('calcula consumo sem itens cancelados, taxa sugerida e restante', async () => {
        const result = await setup().sut.execute(INPUT);

        expect(result).toMatchObject({
            id: 'comanda-1',
            status: 'OPEN',
            consumption: 100,
            suggestedServiceFee: 10,
            paidAmount: 0,
            paidServiceFee: 0,
            remaining: 100,
            closedAt: null,
            closedBy: null,
        });
        expect(result.orders[0].items).toHaveLength(2);
    });

    it('mostra o pagamento cancelado, com quem cancelou, sem contá-lo', async () => {
        const { sut, payments } = setup();
        payments.listByBill.mockResolvedValue([
            makePaymentDetails({
                method: 'CASH',
                amountCents: 4000,
                serviceFeeCents: 400,
                amountReceivedCents: 5000,
                changeAmountCents: 600,
            }),
            {
                ...makePaymentDetails({
                    id: 'pagamento-2',
                    canceledAt: new Date('2026-12-23T19:00:00Z'),
                }),
                canceledBy: { id: 'dono-1', name: 'Brisa' },
            },
        ]);

        const result = await sut.execute(INPUT);

        expect(result).toMatchObject({
            paidAmount: 40,
            paidServiceFee: 4,
            remaining: 60,
        });
        expect(result.payments).toMatchObject([
            {
                amount: 40,
                serviceFee: 4,
                amountReceived: 50,
                changeAmount: 6,
                receivedBy: { name: 'Ana' },
                canceledBy: null,
            },
            {
                amountReceived: null,
                canceledAt: '2026-12-23T19:00:00.000Z',
                canceledBy: { name: 'Brisa' },
            },
        ]);
    });

    it('responde não encontrado para id de outro estabelecimento', async () => {
        const { sut, bills } = setup();
        bills.findDetails.mockResolvedValue(null);

        await expect(sut.execute(INPUT)).rejects.toThrow(
            'Comanda não encontrada',
        );
    });
});
