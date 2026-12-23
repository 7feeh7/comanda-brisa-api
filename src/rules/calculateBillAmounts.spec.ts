import { describe, expect, it } from 'vitest';
import {
    calculateBillAmounts,
    calculateServiceFee,
} from './calculateBillAmounts';

describe('calculateServiceFee', () => {
    it.each([
        [10000, 1000, 1000],
        [5, 1000, 1],
        [4, 1000, 0],
        [1999, 1250, 250],
        [10000, 0, 0],
        [10000, 10000, 10000],
    ])(
        '%i centavos a %i pontos-base dão %i centavos, com meio centavo subindo',
        (amount, basisPoints, expected) => {
            expect(calculateServiceFee(amount, basisPoints)).toBe(expected);
        },
    );
});

describe('calculateBillAmounts', () => {
    it('soma itens e pagamentos ignorando os cancelados', () => {
        const amounts = calculateBillAmounts({
            serviceFeeBasisPoints: 1000,
            items: [
                { unitPriceCents: 1999, quantity: 3, status: 'DELIVERED' },
                { unitPriceCents: 500, quantity: 2, status: 'PENDING' },
                { unitPriceCents: 9900, quantity: 1, status: 'CANCELED' },
            ],
            payments: [
                { amountCents: 2000, serviceFeeCents: 200, canceledAt: null },
                { amountCents: 1000, serviceFeeCents: 0, canceledAt: null },
                {
                    amountCents: 3000,
                    serviceFeeCents: 300,
                    canceledAt: new Date(),
                },
            ],
        });

        expect(amounts).toEqual({
            consumptionCents: 6997,
            suggestedServiceFeeCents: 700,
            paidAmountCents: 3000,
            paidServiceFeeCents: 200,
            remainingCents: 3997,
        });
    });

    it('devolve tudo zerado para comanda sem itens e sem pagamentos', () => {
        expect(
            calculateBillAmounts({
                serviceFeeBasisPoints: 1000,
                items: [],
                payments: [],
            }),
        ).toEqual({
            consumptionCents: 0,
            suggestedServiceFeeCents: 0,
            paidAmountCents: 0,
            paidServiceFeeCents: 0,
            remainingCents: 0,
        });
    });
});
