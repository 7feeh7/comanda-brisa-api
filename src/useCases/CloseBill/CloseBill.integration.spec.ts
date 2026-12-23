import { randomUUID } from 'node:crypto';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { app } from '@/app';
import {
    createDeliveredBill,
    createTestEstablishment,
    createTestMenu,
    createTestTable,
    orderBody,
} from '@/tests/integration';

describe('pagamento e fechamento', () => {
    let establishment: Awaited<ReturnType<typeof createTestEstablishment>>;
    let menu: Awaited<ReturnType<typeof createTestMenu>>;
    let tableId: string;
    let billId: string;

    beforeEach(async () => {
        establishment = await createTestEstablishment();
        menu = await createTestMenu(establishment);
        tableId = await createTestTable(establishment);
        // 35 + 35 + 15 + 15 = R$ 100,00
        billId = await createDeliveredBill(establishment, tableId, [
            menu.fries,
            menu.fries,
            menu.skol,
            menu.skol,
        ]);
    });

    afterAll(() => app.close());

    function pay(amount: number, extra: object = {}) {
        return establishment.waiter.call('POST', `/bills/${billId}/payments`, {
            id: randomUUID(),
            method: 'PIX',
            amount,
            includeServiceFee: false,
            ...extra,
        });
    }

    async function readBill() {
        return (
            await establishment.waiter.call('GET', `/bills/${billId}`)
        ).json();
    }

    it('divide a conta, calcula taxa e troco, fecha e libera a mesa', async () => {
        const { waiter } = establishment;

        expect(await readBill()).toMatchObject({
            consumption: 100,
            suggestedServiceFee: 10,
            remaining: 100,
        });
        await pay(60, { includeServiceFee: true });
        expect(
            (await waiter.call('POST', `/bills/${billId}/close`)).json(),
        ).toEqual({ message: 'Falta pagar R$ 40,00 da comanda' });
        await pay(40, { method: 'CASH', amountReceived: 50 });

        const paid = await readBill();
        expect(paid).toMatchObject({
            paidAmount: 100,
            paidServiceFee: 6,
            remaining: 0,
        });
        expect(paid.payments[1]).toMatchObject({
            amountReceived: 50,
            changeAmount: 10,
            receivedBy: { id: waiter.id },
        });

        expect(
            (await waiter.call('POST', `/bills/${billId}/close`)).statusCode,
        ).toBe(200);
        expect(await readBill()).toMatchObject({
            status: 'CLOSED',
            closedBy: { id: waiter.id },
        });

        await waiter.call('POST', '/orders', orderBody(tableId, [menu.skol]));
        const [newBill] = (await waiter.call('GET', '/bills')).json();
        expect(newBill.id).not.toBe(billId);
    });

    it('recusa qualquer mudança em comanda fechada', async () => {
        const { waiter, owner } = establishment;
        const paymentId = randomUUID();
        await pay(100, { id: paymentId });
        await waiter.call('POST', `/bills/${billId}/close`);
        const [item] = (await readBill()).orders[0].items;

        const responses = await Promise.all([
            pay(1),
            owner.call(
                'PATCH',
                `/bills/${billId}/payments/${paymentId}/cancel`,
            ),
            owner.call('PATCH', `/order-items/${item.id}/cancel`, {
                reason: 'tarde demais',
            }),
            waiter.call('POST', `/bills/${billId}/close`),
            waiter.call('POST', `/bills/${billId}/cancel`),
        ]);

        expect(responses.map((response) => response.statusCode)).toEqual([
            409, 409, 409, 409, 409,
        ]);
        expect((await pay(100, { id: paymentId })).statusCode).toBe(200);
    });

    it('exige cancelar o pagamento antes do item e mantém o cancelado visível', async () => {
        const { owner, waiter } = establishment;
        const paymentId = randomUUID();
        await pay(100, { id: paymentId });
        const [item] = (await readBill()).orders[0].items;
        const cancelItem = () =>
            owner.call('PATCH', `/order-items/${item.id}/cancel`, {
                reason: 'veio frio',
            });
        const paymentUrl = `/bills/${billId}/payments/${paymentId}/cancel`;

        expect((await cancelItem()).statusCode).toBe(409);
        expect((await waiter.call('PATCH', paymentUrl)).statusCode).toBe(403);
        expect((await owner.call('PATCH', paymentUrl)).statusCode).toBe(200);
        expect((await cancelItem()).statusCode).toBe(200);
        expect(await readBill()).toMatchObject({
            consumption: 65,
            paidAmount: 0,
            payments: [{ id: paymentId, canceledBy: { id: owner.id } }],
        });
    });

    it('cancela só a comanda sem item ativo', async () => {
        const { owner, waiter } = establishment;
        const cancel = () => waiter.call('POST', `/bills/${billId}/cancel`);

        expect((await cancel()).statusCode).toBe(409);

        for (const item of (await readBill()).orders[0].items) {
            await owner.call('PATCH', `/order-items/${item.id}/cancel`, {
                reason: 'mesa errada',
            });
        }

        expect(
            (await waiter.call('POST', `/bills/${billId}/close`)).statusCode,
        ).toBe(409);
        expect((await cancel()).statusCode).toBe(200);
        expect((await readBill()).status).toBe('CANCELED');
    });

    it('nunca põe pedido novo em comanda fechada ao mesmo tempo', async () => {
        const { waiter } = establishment;
        await pay(100);
        const body = orderBody(tableId, [menu.skol]);

        const [closed, ordered] = await Promise.all([
            waiter.call('POST', `/bills/${billId}/close`),
            waiter.call('POST', '/orders', body),
        ]);

        expect(ordered.statusCode).toBe(201);
        const order = (await waiter.call('GET', `/orders/${body.id}`)).json();
        const isSameBill = order.billId === billId;
        expect(closed.statusCode).toBe(isSameBill ? 409 : 200);
        expect((await readBill()).status).toBe(isSameBill ? 'OPEN' : 'CLOSED');
    });

    it('grava só um de dois pagamentos simultâneos do valor restante', async () => {
        const responses = await Promise.all([pay(100), pay(100)]);

        expect(responses.map((response) => response.statusCode).sort()).toEqual(
            [201, 409],
        );
        expect(await readBill()).toMatchObject({
            paidAmount: 100,
            remaining: 0,
        });
    });

    it('grava só um pagamento quando o mesmo id chega duas vezes ao mesmo tempo', async () => {
        const id = randomUUID();

        const responses = await Promise.all([pay(50, { id }), pay(50, { id })]);

        expect(responses.map((response) => response.statusCode).sort()).toEqual(
            [200, 201],
        );
        expect((await readBill()).paidAmount).toBe(50);
    });

    it('altera a taxa de serviço só para os próximos pagamentos', async () => {
        const { owner, waiter, kitchen } = establishment;
        await pay(50, { includeServiceFee: true });

        const updated = await owner.call('PUT', '/establishment', {
            name: 'Barraca Nova',
            city: 'Ubatuba',
            serviceFeePercent: 12.5,
        });
        await pay(50, { includeServiceFee: true });

        expect(updated.statusCode).toBe(200);
        expect((await owner.call('GET', '/establishment')).json()).toEqual({
            id: establishment.id,
            name: 'Barraca Nova',
            city: 'Ubatuba',
            serviceFeePercent: 12.5,
        });
        expect((await readBill()).paidServiceFee).toBe(11.25);
        expect((await waiter.call('GET', '/establishment')).statusCode).toBe(
            403,
        );
        expect(
            (await kitchen.call('POST', `/bills/${billId}/close`)).statusCode,
        ).toBe(403);
    });

    it('responde 404 para comanda de outro estabelecimento', async () => {
        const other = await createTestEstablishment();

        const responses = await Promise.all([
            other.owner.call('POST', `/bills/${billId}/close`),
            other.owner.call('POST', `/bills/${billId}/cancel`),
            other.owner.call('POST', `/bills/${billId}/payments`, {
                id: randomUUID(),
                method: 'PIX',
                amount: 1,
                includeServiceFee: false,
            }),
        ]);

        expect(responses.map((response) => response.statusCode)).toEqual([
            404, 404, 404,
        ]);
    });

    it('aceita só um entre pagar tudo e cancelar um item ao mesmo tempo', async () => {
        const [item] = (await readBill()).orders[0].items;

        const responses = await Promise.all([
            pay(100),
            establishment.owner.call(
                'PATCH',
                `/order-items/${item.id}/cancel`,
                {
                    reason: 'veio frio',
                },
            ),
        ]);

        expect(
            responses.filter((response) => response.statusCode === 409),
        ).toHaveLength(1);
        expect((await readBill()).remaining).toBeGreaterThanOrEqual(0);
    });

    it('tira da fila os itens da comanda fechada e lista do mais antigo ao mais novo', async () => {
        const { waiter } = establishment;
        await pay(100);
        await waiter.call('POST', `/bills/${billId}/close`);
        for (const product of [menu.skol, menu.fries, menu.caipirinha]) {
            await waiter.call('POST', '/orders', orderBody(tableId, [product]));
        }

        const queue = (await waiter.call('GET', '/order-items')).json();

        expect(
            queue.map((item: { productName: string }) => item.productName),
        ).toEqual(['Skol', 'Batata frita', 'Caipirinha']);
    });
});
