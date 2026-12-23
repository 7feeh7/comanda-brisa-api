import type { PaymentMethod } from '@/entities/Payment';
import type { IReportPeriod } from '@/rules/resolveReportPeriod';

export const REVENUE_GROUPINGS = ['day', 'month'] as const;
export type RevenueGrouping = (typeof REVENUE_GROUPINGS)[number];

export interface IRevenueRow {
    period: string;
    amountCents: number;
    serviceFeeCents: number;
}

export interface IClosedBillsTotal {
    closedBills: number;
    amountCents: number;
}

export interface IPaymentMethodRow {
    method: PaymentMethod;
    amountCents: number;
    serviceFeeCents: number;
    count: number;
}

export interface IBestSellerRow {
    productName: string;
    quantity: number;
    revenueCents: number;
}

export interface IWaiterSalesRow {
    waiterId: string;
    waiterName: string;
    amountCents: number;
    serviceFeeCents: number;
    billsCount: number;
}

export interface IReportsRepository {
    revenueByPeriod(
        establishmentId: string,
        period: IReportPeriod,
        groupBy: RevenueGrouping,
    ): Promise<IRevenueRow[]>;
    closedBillsTotal(
        establishmentId: string,
        period: IReportPeriod,
    ): Promise<IClosedBillsTotal>;
    paymentMethods(
        establishmentId: string,
        period: IReportPeriod,
    ): Promise<IPaymentMethodRow[]>;
    bestSellers(
        establishmentId: string,
        period: IReportPeriod,
        limit: number,
    ): Promise<IBestSellerRow[]>;
    salesByWaiter(
        establishmentId: string,
        period: IReportPeriod,
    ): Promise<IWaiterSalesRow[]>;
}
