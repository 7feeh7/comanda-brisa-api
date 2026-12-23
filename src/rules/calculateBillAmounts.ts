import type { OrderItem } from '@/entities/OrderItem';
import type { Payment } from '@/entities/Payment';
import { multiplyCents } from '@/utils/money';

const BASIS_POINTS_IN_WHOLE = 10_000;

export interface IBillBalance {
    consumptionCents: number;
    paidAmountCents: number;
    paidServiceFeeCents: number;
    remainingCents: number;
}

export interface IBillAmounts extends IBillBalance {
    suggestedServiceFeeCents: number;
}

export interface IBillBalanceInput {
    items: Pick<OrderItem, 'unitPriceCents' | 'quantity' | 'status'>[];
    payments: Pick<Payment, 'amountCents' | 'serviceFeeCents' | 'canceledAt'>[];
}

export interface IBillAmountsInput extends IBillBalanceInput {
    serviceFeeBasisPoints: number;
}

function sum(values: number[]): number {
    return values.reduce((total, value) => total + value, 0);
}

export function calculateServiceFee(
    amountCents: number,
    serviceFeeBasisPoints: number,
): number {
    return Math.floor(
        (amountCents * serviceFeeBasisPoints + BASIS_POINTS_IN_WHOLE / 2) /
            BASIS_POINTS_IN_WHOLE,
    );
}

export function calculateBillBalance({
    items,
    payments,
}: IBillBalanceInput): IBillBalance {
    const activePayments = payments.filter(
        (payment) => payment.canceledAt === null,
    );
    const consumptionCents = sum(
        items
            .filter((item) => item.status !== 'CANCELED')
            .map((item) => multiplyCents(item.unitPriceCents, item.quantity)),
    );
    const paidAmountCents = sum(
        activePayments.map((payment) => payment.amountCents),
    );

    return {
        consumptionCents,
        paidAmountCents,
        paidServiceFeeCents: sum(
            activePayments.map((payment) => payment.serviceFeeCents),
        ),
        remainingCents: consumptionCents - paidAmountCents,
    };
}

export function calculateBillAmounts({
    serviceFeeBasisPoints,
    ...balanceInput
}: IBillAmountsInput): IBillAmounts {
    const balance = calculateBillBalance(balanceInput);

    return {
        ...balance,
        suggestedServiceFeeCents: calculateServiceFee(
            balance.consumptionCents,
            serviceFeeBasisPoints,
        ),
    };
}
