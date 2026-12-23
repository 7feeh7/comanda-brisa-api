import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { app } from '@/app';
import {
    createTestEstablishment,
    createTestMenu,
    createTestTable,
    orderBody,
} from '@/tests/integration';

interface IItem {
    id: string;
    productName: string;
    status: string;
    preparingAt: string | null;
}

describe('fluxo dos itens', () => {
    let establishment: Awaited<ReturnType<typeof createTestEstablishment>>;
    let orderId: string;
    let itemIds: Record<string, string>;

    beforeEach(async () => {
        establishment = await createTestEstablishment();
        const menu = await createTestMenu(establishment);
        const tableId = await createTestTable(establishment);
        const body = orderBody(tableId, [
            menu.skol,
            menu.caipirinha,
            menu.fries,
        ]);
        await establishment.waiter.call('POST', '/orders', body);
        orderId = body.id;
        itemIds = Object.fromEntries(
            (await readOrder()).items.map((item) => [
                item.productName,
                item.id,
            ]),
        );
    });

    afterAll(() => app.close());

    async function readOrder(): Promise<{ status: string; items: IItem[] }> {
        return (
            await establishment.waiter.call('GET', `/orders/${orderId}`)
        ).json();
    }

    async function namesOf(
        employee: typeof establishment.waiter,
        query: string,
    ): Promise<string[]> {
        const items: IItem[] = (
            await employee.call('GET', `/order-items?${query}`)
        ).json();

        return items.map((item) => item.productName).sort();
    }

    it('leva o pedido do preparo à entrega', async () => {
        const { kitchen, waiter } = establishment;
        const fries = `/order-items/${itemIds['Batata frita']}`;

        expect(
            await namesOf(
                kitchen,
                'status=PENDING,PREPARING&destination=COUNTER,KITCHEN',
            ),
        ).toEqual(['Batata frita', 'Caipirinha']);
        expect(await namesOf(kitchen, 'destination=DIRECT')).toEqual([]);
        expect(
            await namesOf(waiter, 'status=PENDING&destination=DIRECT'),
        ).toEqual(['Skol']);

        expect((await kitchen.call('PATCH', `${fries}/ready`)).statusCode).toBe(
            409,
        );
        await kitchen.call('PATCH', `${fries}/start`);
        await kitchen.call('PATCH', `${fries}/ready`);

        const [ready] = (
            await waiter.call('GET', '/order-items?status=READY')
        ).json();
        expect(ready).toMatchObject({
            productName: 'Batata frita',
            tableIdentifier: '7',
            waiterName: 'Funcionário WAITER',
        });

        const refused = await waiter.call('POST', '/order-items/deliver', {
            ids: Object.values(itemIds),
        });
        expect(refused.statusCode).toBe(409);
        expect(refused.json().message).toContain(itemIds.Caipirinha);
        expect(refused.json().message).not.toContain(itemIds.Skol);
        expect(await namesOf(waiter, 'status=DELIVERED')).toEqual([]);

        const ids = [itemIds.Skol, itemIds['Batata frita']];
        for (let attempt = 0; attempt < 2; attempt++) {
            const delivered = await waiter.call(
                'POST',
                '/order-items/deliver',
                { ids },
            );
            expect(delivered.statusCode).toBe(200);
        }
        expect((await readOrder()).status).toBe('IN_PROGRESS');
    });

    it('responde 200 para dois inícios simultâneos e grava a data uma vez só', async () => {
        const { kitchen, owner } = establishment;
        const url = `/order-items/${itemIds['Batata frita']}/start`;
        const readPreparingAt = async () =>
            (await readOrder()).items.find(
                (item) => item.productName === 'Batata frita',
            )?.preparingAt;

        const responses = await Promise.all([
            kitchen.call('PATCH', url),
            owner.call('PATCH', url),
        ]);
        const preparingAt = await readPreparingAt();
        const repeated = await kitchen.call('PATCH', url);

        expect(responses.map((response) => response.statusCode)).toEqual([
            200, 200,
        ]);
        expect(preparingAt).not.toBeNull();
        expect(repeated.statusCode).toBe(200);
        expect(await readPreparingAt()).toBe(preparingAt);
    });

    it('avisa o garçom do item cancelado pela cozinha', async () => {
        const { kitchen, waiter } = establishment;
        const before = new Date(Date.now() - 60_000).toISOString();
        const fries = `/order-items/${itemIds['Batata frita']}`;
        await kitchen.call('PATCH', `${fries}/start`);

        const byWaiter = await waiter.call('PATCH', `${fries}/cancel`, {
            reason: 'desistiu',
        });
        const byKitchen = await kitchen.call('PATCH', `${fries}/cancel`, {
            reason: 'acabou a batata',
        });

        expect(byWaiter.statusCode).toBe(403);
        expect(byKitchen.statusCode).toBe(200);
        const canceled = (
            await waiter.call(
                'GET',
                `/order-items?status=CANCELED&updatedSince=${before}`,
            )
        ).json();
        expect(canceled).toMatchObject([
            {
                cancellationReason: 'acabou a batata',
                canceledByName: 'Funcionário KITCHEN',
            },
        ]);
        const future = new Date(Date.now() + 60_000).toISOString();
        expect(
            await namesOf(waiter, `status=CANCELED&updatedSince=${future}`),
        ).toEqual([]);
    });

    it('limita cada ação ao perfil e ao estabelecimento', async () => {
        const { kitchen, waiter } = establishment;
        const other = await createTestEstablishment();
        const skol = `/order-items/${itemIds.Skol}`;

        const statuses = await Promise.all([
            waiter.call('PATCH', `${skol}/start`),
            waiter.call('PATCH', `${skol}/ready`),
            kitchen.call('POST', '/order-items/deliver', {
                ids: [itemIds.Skol],
            }),
            kitchen.call('PATCH', `${skol}/start`),
            other.kitchen.call('PATCH', `${skol}/start`),
            other.waiter.call('POST', '/order-items/deliver', {
                ids: [itemIds.Skol],
            }),
            other.owner.call('PATCH', `${skol}/cancel`, { reason: 'intruso' }),
        ]);

        expect(statuses.map((response) => response.statusCode)).toEqual([
            403, 403, 403, 400, 404, 404, 404,
        ]);
        expect(await namesOf(other.owner, '')).toEqual([]);
    });
});
