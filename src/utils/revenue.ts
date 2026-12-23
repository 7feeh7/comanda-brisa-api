import { centsToAmount } from './money';

export interface IRevenueCents {
    amountCents: number;
    serviceFeeCents: number;
}

export function sumCents(rows: IRevenueCents[]): IRevenueCents {
    return rows.reduce(
        (total, row) => ({
            amountCents: total.amountCents + row.amountCents,
            serviceFeeCents: total.serviceFeeCents + row.serviceFeeCents,
        }),
        { amountCents: 0, serviceFeeCents: 0 },
    );
}

export function toRevenueResponse({
    amountCents,
    serviceFeeCents,
}: IRevenueCents): { amount: number; serviceFee: number; total: number } {
    return {
        amount: centsToAmount(amountCents),
        serviceFee: centsToAmount(serviceFeeCents),
        total: centsToAmount(amountCents + serviceFeeCents),
    };
}
