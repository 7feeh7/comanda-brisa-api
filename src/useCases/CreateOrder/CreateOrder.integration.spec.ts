import { randomUUID } from 'node:crypto';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { app } from '@/app';
import {
    createTestEstablishment,
    createTestMenu,
    createTestTable,
    orderBody,
} from '@/tests/integration';

describe('comandas e pedidos', () => {
    let establishment: Awaited<ReturnType<typeof createTestEstablishment>>;
    let menu: Awaited<ReturnType<typeof createTestMenu>>;
    let tableId: string;

    beforeEach(async () => {
        establishment = await createTestEstablishment();
        menu = await createTestMenu(establishment);
        tableId = await createTestTable(establishment);
    });

    afterAll(() => app.close());

    async function openBills() {
        return (
            await establishment.waiter.call('GET', `/bills?tableId=${tableId}`)
        ).json();
    }

    it('abre a comanda no primeiro pedido, junta o segundo e não duplica o reenvio', async () => {
        const { waiter, owner } = establishment;
        const first = orderBody(tableId, [
            menu.skol,
            menu.caipirinha,
            menu.fries,
        ]);

        const created = await waiter.call('POST', '/orders', first);
        const resent = await waiter.call('POST', '/orders', first);
        await owner.call('POST', '/orders', orderBody(tableId, [menu.skol]));

        expect([created.statusCode, created.body]).toEqual([201, '']);
        expect([resent.statusCode, resent.body]).toEqual([200, '']);

        const bills = await openBills();
        expect(bills).toMatchObject([
            {
                table: { identifier: '7' },
                waiter: { id: waiter.id },
                consumption: 85,
                undeliveredItems: 4,
            },
        ]);

        const bill = (await waiter.call('GET', `/bills/${bills[0].id}`)).json();
        expect(bill.orders).toHaveLength(2);
        expect(bill.consumption).toBe(85);

        const order = (await waiter.call('GET', `/orders/${first.id}`)).json();
        expect(order.status).toBe('PENDING');
        expect(
            order.items.map(
                (item: { productName: string; destination: string }) => [
                    item.productName,
                    item.destination,
                ],
            ),
        ).toEqual([
            ['Batata frita', 'KITCHEN'],
            ['Caipirinha', 'COUNTER'],
            ['Skol', 'DIRECT'],
        ]);
    });

    it('mantém nome, preço e destino do item depois de o produto mudar', async () => {
        const { waiter, owner } = establishment;
        const body = orderBody(tableId, [menu.fries]);
        await waiter.call('POST', '/orders', body);

        await owner.call(
            'PUT',
            `/products/${menu.fries.id}/variations/${menu.fries.variationId}`,
            { name: 'Grande', price: 99 },
        );
        await owner.call('PUT', `/products/${menu.fries.id}`, {
            categoryId: menu.categoryId,
            name: 'Batata rústica',
            destination: 'COUNTER',
        });

        const order = (await waiter.call('GET', `/orders/${body.id}`)).json();
        expect(order.items[0]).toMatchObject({
            productName: 'Batata frita',
            variationName: 'Única',
            unitPrice: 35,
            destination: 'KITCHEN',
        });
    });

    it('recusa o pedido inteiro com produto em falta e não deixa comanda aberta', async () => {
        const { waiter, kitchen } = establishment;
        await kitchen.call('PATCH', `/products/${menu.fries.id}/availability`, {
            available: false,
        });

        const response = await waiter.call(
            'POST',
            '/orders',
            orderBody(tableId, [menu.skol, menu.fries]),
        );

        expect(response.statusCode).toBe(400);
        expect(response.json()).toEqual({
            message: 'Pedido recusado: Batata frita está em falta',
        });
        expect(await openBills()).toEqual([]);
    });

    it('abre uma única comanda para dois primeiros pedidos simultâneos', async () => {
        const { waiter, owner } = establishment;

        const responses = await Promise.all([
            waiter.call('POST', '/orders', orderBody(tableId, [menu.skol])),
            owner.call('POST', '/orders', orderBody(tableId, [menu.fries])),
        ]);

        expect(responses.map((response) => response.statusCode)).toEqual([
            201, 201,
        ]);
        const bills = await openBills();
        expect(bills).toHaveLength(1);
        const bill = (await waiter.call('GET', `/bills/${bills[0].id}`)).json();
        expect(bill.orders).toHaveLength(2);
    });

    it('grava um único pedido quando o mesmo id chega duas vezes ao mesmo tempo', async () => {
        const { waiter } = establishment;
        const body = orderBody(tableId, [menu.skol]);

        const responses = await Promise.all([
            waiter.call('POST', '/orders', body),
            waiter.call('POST', '/orders', body),
        ]);

        expect(responses.map((response) => response.statusCode).sort()).toEqual(
            [200, 201],
        );
        const [bill] = await openBills();
        expect(bill.consumption).toBe(15);
    });

    it('informa a comanda aberta da mesa e impede desativá-la', async () => {
        const { waiter, owner } = establishment;
        await waiter.call('POST', '/orders', orderBody(tableId, [menu.skol]));

        const [table] = (await waiter.call('GET', '/tables')).json();
        const deactivated = await owner.call(
            'PATCH',
            `/tables/${tableId}/active`,
            { active: false },
        );

        expect(table.openBillId).toBe((await openBills())[0].id);
        expect(deactivated.statusCode).toBe(409);
    });

    it('isola estabelecimentos, sem revelar pedido com o mesmo id', async () => {
        const other = await createTestEstablishment();
        const otherMenu = await createTestMenu(other);
        const otherTableId = await createTestTable(other);
        const body = orderBody(tableId, [menu.skol]);
        await establishment.waiter.call('POST', '/orders', body);
        const [bill] = await openBills();

        const sameId = await other.waiter.call(
            'POST',
            '/orders',
            orderBody(otherTableId, [otherMenu.skol], body.id),
        );
        const foreignVariation = await other.waiter.call(
            'POST',
            '/orders',
            orderBody(otherTableId, [menu.skol]),
        );
        const foreignTable = await other.waiter.call(
            'POST',
            '/orders',
            orderBody(tableId, [otherMenu.skol]),
        );

        expect(sameId.statusCode).toBe(409);
        expect(foreignVariation.statusCode).toBe(400);
        expect(foreignTable.statusCode).toBe(404);
        for (const url of [`/orders/${body.id}`, `/bills/${bill.id}`]) {
            expect((await other.waiter.call('GET', url)).statusCode).toBe(404);
        }
    });

    it('responde 403 para a cozinha e 400 para corpo inválido', async () => {
        const { kitchen, waiter } = establishment;

        for (const url of ['/bills', `/orders/${randomUUID()}`]) {
            expect((await kitchen.call('GET', url)).statusCode).toBe(403);
        }

        const body = orderBody(tableId, [menu.skol]);
        for (const quantity of [0, 100, 1.5]) {
            const response = await waiter.call('POST', '/orders', {
                ...body,
                items: [{ ...body.items[0], quantity }],
            });
            expect(response.statusCode).toBe(400);
        }
    });
});
