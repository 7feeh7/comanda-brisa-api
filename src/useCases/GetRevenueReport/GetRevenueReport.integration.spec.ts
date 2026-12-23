import { randomUUID } from 'node:crypto';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { app } from '@/app';
import { connection } from '@/database/connection';
import {
    createDeliveredBill,
    createTestEstablishment,
    createTestMenu,
    createTestTable,
    type ITestProduct,
} from '@/tests/integration';

const PERIOD = 'from=2026-12-01&to=2026-12-31';

describe('relatórios', () => {
    let establishment: Awaited<ReturnType<typeof createTestEstablishment>>;
    let menu: Awaited<ReturnType<typeof createTestMenu>>;
    let tableId: string;

    beforeEach(async () => {
        establishment = await createTestEstablishment();
        menu = await createTestMenu(establishment);
        tableId = await createTestTable(establishment);
    });

    afterAll(() => app.close());

    async function registerSale(
        products: ITestProduct[],
        {
            amount,
            method = 'PIX',
            paidAt,
            close = true,
        }: { amount: number; method?: string; paidAt: string; close?: boolean },
    ): Promise<{ billId: string; paymentId: string }> {
        const { waiter } = establishment;
        const billId = await createDeliveredBill(
            establishment,
            tableId,
            products,
        );
        const paymentId = randomUUID();
        await waiter.call('POST', `/bills/${billId}/payments`, {
            id: paymentId,
            method,
            amount,
            includeServiceFee: true,
            amountReceived: method === 'CASH' ? 1000 : undefined,
        });

        if (close) {
            await waiter.call('POST', `/bills/${billId}/close`);
            await connection('bills')
                .where({ id: billId })
                .update({ closed_at: paidAt });
        }

        await connection('payments')
            .where({ id: paymentId })
            .update({ paid_at: paidAt });
        await connection('order_items')
            .whereIn(
                'order_id',
                connection('orders').where({ bill_id: billId }).select('id'),
            )
            .update({ created_at: paidAt });

        return { billId, paymentId };
    }

    async function report(path: string, query = PERIOD) {
        return (
            await establishment.owner.call('GET', `/reports/${path}?${query}`)
        ).json();
    }

    it('separa em dias diferentes pagamentos às 23:30 e às 00:30 de São Paulo', async () => {
        await registerSale([menu.skol], {
            amount: 15,
            paidAt: '2026-12-26T23:30:00-03:00',
        });
        await registerSale([menu.caipirinha], {
            amount: 20,
            paidAt: '2026-12-27T00:30:00-03:00',
        });

        const revenue = await report('revenue');
        const saturday = await report(
            'revenue',
            'from=2026-12-26&to=2026-12-26',
        );
        const monthly = await report('revenue', `${PERIOD}&groupBy=month`);

        expect(revenue).toEqual({
            summary: {
                amount: 35,
                serviceFee: 3.5,
                total: 38.5,
                closedBills: 2,
                averageTicket: 17.5,
            },
            rows: [
                {
                    period: '2026-12-26',
                    amount: 15,
                    serviceFee: 1.5,
                    total: 16.5,
                },
                { period: '2026-12-27', amount: 20, serviceFee: 2, total: 22 },
            ],
        });
        expect(saturday.summary).toMatchObject({ amount: 15, closedBills: 1 });
        expect(monthly.rows).toEqual([
            { period: '2026-12', amount: 35, serviceFee: 3.5, total: 38.5 },
        ]);
    });

    it('ignora pagamento e item cancelados e conta comanda aberta só no faturamento', async () => {
        const { owner, waiter } = establishment;
        const paidAt = '2026-12-10T15:00:00-03:00';
        await registerSale([menu.fries, menu.skol, menu.skol], {
            amount: 65,
            method: 'CASH',
            paidAt,
        });
        const open = await registerSale([menu.fries, menu.caipirinha], {
            amount: 20,
            paidAt,
            close: false,
        });
        const wrong = randomUUID();
        await waiter.call('POST', `/bills/${open.billId}/payments`, {
            id: wrong,
            method: 'CARD',
            amount: 10,
            includeServiceFee: false,
        });
        await connection('payments')
            .where({ id: wrong })
            .update({ paid_at: paidAt });
        await owner.call(
            'PATCH',
            `/bills/${open.billId}/payments/${wrong}/cancel`,
        );
        const bill = (await waiter.call('GET', `/bills/${open.billId}`)).json();
        const fries = bill.orders[0].items.find(
            (item: { productName: string }) =>
                item.productName === 'Batata frita',
        );
        await owner.call('PATCH', `/order-items/${fries.id}/cancel`, {
            reason: 'veio fria',
        });

        expect((await report('revenue')).summary).toEqual({
            amount: 85,
            serviceFee: 8.5,
            total: 93.5,
            closedBills: 1,
            averageTicket: 65,
        });
        expect(await report('payment-methods')).toEqual([
            {
                method: 'CASH',
                amount: 65,
                serviceFee: 6.5,
                total: 71.5,
                count: 1,
            },
            { method: 'PIX', amount: 20, serviceFee: 2, total: 22, count: 1 },
        ]);
        expect(await report('best-sellers')).toEqual([
            { productName: 'Skol', quantity: 2, revenue: 30 },
            { productName: 'Batata frita', quantity: 1, revenue: 35 },
            { productName: 'Caipirinha', quantity: 1, revenue: 20 },
        ]);
        expect(await report('best-sellers', `${PERIOD}&limit=1`)).toHaveLength(
            1,
        );
        expect(await report('sales-by-waiter')).toEqual([
            {
                waiterId: waiter.id,
                waiterName: 'Funcionário WAITER',
                amount: 65,
                serviceFee: 6.5,
                billsCount: 1,
            },
        ]);
    });

    it('recusa período inválido, outros perfis e não mistura estabelecimentos', async () => {
        const { owner, waiter, kitchen } = establishment;
        const other = await createTestEstablishment();
        await registerSale([menu.skol], {
            amount: 15,
            paidAt: '2026-12-10T15:00:00-03:00',
        });

        for (const query of [
            '',
            'from=2026-12-01',
            'from=2026-12-02&to=2026-12-01',
            'from=2025-01-01&to=2026-12-31',
            'from=01/12/2026&to=2026-12-31',
        ]) {
            const response = await owner.call(
                'GET',
                `/reports/revenue?${query}`,
            );
            expect(response.statusCode, query).toBe(400);
        }

        for (const path of [
            'revenue',
            'payment-methods',
            'best-sellers',
            'sales-by-waiter',
        ]) {
            const url = `/reports/${path}?${PERIOD}`;
            expect((await waiter.call('GET', url)).statusCode).toBe(403);
            expect((await kitchen.call('GET', url)).statusCode).toBe(403);
        }

        const foreign = (
            await other.owner.call('GET', `/reports/revenue?${PERIOD}`)
        ).json();
        expect(foreign.rows).toEqual([]);
        expect(foreign.summary).toEqual({
            amount: 0,
            serviceFee: 0,
            total: 0,
            closedBills: 0,
            averageTicket: 0,
        });
    });
});
