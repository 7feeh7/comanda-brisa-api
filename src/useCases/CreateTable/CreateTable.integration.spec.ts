import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { app } from '@/app';
import { createTestEstablishment, createTestTable } from '@/tests/integration';

describe('mesas e categorias', () => {
    let establishment: Awaited<ReturnType<typeof createTestEstablishment>>;

    beforeEach(async () => {
        establishment = await createTestEstablishment();
    });

    afterAll(() => app.close());

    it('lista as mesas ativas em ordem natural e esconde a desativada do garçom', async () => {
        const { owner, waiter } = establishment;

        for (const identifier of ['10', 'Guarda-sol 3', '2', '1']) {
            await owner.call('POST', '/tables', { identifier });
        }

        const identifiersOf = async (
            employee: typeof waiter,
            query = '',
        ): Promise<string[]> =>
            (await employee.call('GET', `/tables${query}`))
                .json()
                .map((table: { identifier: string }) => table.identifier);
        const inactiveId = await createTestTable(establishment, '3');
        await owner.call('PATCH', `/tables/${inactiveId}/active`, {
            active: false,
        });

        const active = ['1', '2', '10', 'Guarda-sol 3'];
        const all = ['1', '2', '3', '10', 'Guarda-sol 3'];
        expect(await identifiersOf(waiter)).toEqual(active);
        expect(await identifiersOf(waiter, '?includeInactive=true')).toEqual(
            active,
        );
        expect(await identifiersOf(owner, '?includeInactive=true')).toEqual(
            all,
        );
    });

    it('recusa identificação repetida sem diferenciar maiúsculas, só no mesmo estabelecimento', async () => {
        const { owner } = establishment;
        const other = await createTestEstablishment();
        const id = await createTestTable(establishment, '12A');
        await createTestTable(establishment, '13');

        const repeated = await owner.call('POST', '/tables', {
            identifier: ' 12a ',
        });
        const renamed = await owner.call('PUT', `/tables/${id.toUpperCase()}`, {
            identifier: '12a',
        });
        const conflicting = await owner.call('PUT', `/tables/${id}`, {
            identifier: '13',
        });
        const elsewhere = await other.owner.call('POST', '/tables', {
            identifier: '12A',
        });

        expect(repeated.statusCode).toBe(409);
        expect(renamed.statusCode).toBe(200);
        expect(conflicting.statusCode).toBe(409);
        expect(elsewhere.statusCode).toBe(201);
    });

    it('responde 409, e nunca 500, para duas mesas iguais criadas ao mesmo tempo', async () => {
        const create = () =>
            establishment.owner.call('POST', '/tables', { identifier: '5' });

        const responses = await Promise.all([create(), create()]);

        expect(responses.map((response) => response.statusCode).sort()).toEqual(
            [201, 409],
        );
    });

    it('limita mesas e categorias por perfil e por estabelecimento', async () => {
        const { owner, waiter, kitchen } = establishment;
        const other = await createTestEstablishment();
        const id = await createTestTable(establishment);

        expect((await kitchen.call('GET', '/tables')).statusCode).toBe(403);
        expect(
            (await waiter.call('POST', '/tables', { identifier: '9' }))
                .statusCode,
        ).toBe(403);
        expect((await waiter.call('GET', '/categories')).statusCode).toBe(403);
        expect((await kitchen.call('GET', '/categories')).statusCode).toBe(403);
        expect(
            (
                await other.owner.call('PUT', `/tables/${id}`, {
                    identifier: '8',
                })
            ).statusCode,
        ).toBe(404);
        expect(
            (await owner.call('POST', '/tables', { identifier: '   ' }))
                .statusCode,
        ).toBe(400);
    });

    it('ordena as categorias, põe a nova no fim e recusa nome repetido', async () => {
        const { owner } = establishment;
        const other = await createTestEstablishment();
        const create = (name: string, sortOrder?: number) =>
            owner.call('POST', '/categories', { name, sortOrder });

        await create('Petiscos', 1);
        await create('Bebidas', 0);
        await create('Drinks', 1);
        await create('Pratos');

        const categories = (await owner.call('GET', '/categories')).json();
        expect(
            categories.map(
                ({ name, sortOrder }: { name: string; sortOrder: number }) => [
                    name,
                    sortOrder,
                ],
            ),
        ).toEqual([
            ['Bebidas', 0],
            ['Drinks', 1],
            ['Petiscos', 1],
            ['Pratos', 2],
        ]);
        expect((await create('petiscos')).statusCode).toBe(409);

        const url = `/categories/${categories[0].id}`;
        expect(
            (await owner.call('PATCH', `${url}/active`, { active: false }))
                .statusCode,
        ).toBe(200);
        expect(
            (await other.owner.call('PATCH', `${url}/active`, { active: true }))
                .statusCode,
        ).toBe(404);
        expect((await other.owner.call('GET', '/categories')).json()).toEqual(
            [],
        );
    });
});
