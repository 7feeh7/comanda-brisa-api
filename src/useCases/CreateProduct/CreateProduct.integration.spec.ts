import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { app } from '@/app';
import { connection } from '@/database/connection';
import { Product } from '@/entities/Product';
import { ProductVariation } from '@/entities/ProductVariation';
import { KnexTransactionProvider } from '@/providers/implementations/KnexTransactionProvider';
import { PostgresProductsRepository } from '@/repositories/implementations/PostgresProductsRepository';
import { createTestEstablishment, createTestMenu } from '@/tests/integration';

describe('produtos e cardápio', () => {
    let establishment: Awaited<ReturnType<typeof createTestEstablishment>>;
    let menu: Awaited<ReturnType<typeof createTestMenu>>;

    beforeEach(async () => {
        establishment = await createTestEstablishment();
        menu = await createTestMenu(establishment);
    });

    afterAll(() => app.close());

    async function readMenu(employee = establishment.waiter) {
        const categories = (await employee.call('GET', '/menu')).json();

        return categories.flatMap(
            (category: { products: unknown[] }) => category.products,
        );
    }

    it('cadastra variações com e sem preço e só mostra no cardápio o que pode ser vendido', async () => {
        const { owner } = establishment;
        const create = (name: string, variations: object[]) =>
            owner.call('POST', '/products', {
                categoryId: menu.categoryId,
                name,
                destination: 'COUNTER',
                variations,
            });

        const rum = await create('Rum', [
            { name: 'Dose', price: 19.99 },
            { name: 'Litro', price: 150 },
            { name: 'Garrafa' },
        ]);
        await create('Tequila', [{ name: 'Dose' }]);

        expect(rum.statusCode).toBe(201);
        const products = await readMenu();
        expect(products.map(({ name }: { name: string }) => name)).toEqual([
            'Batata frita',
            'Caipirinha',
            'Rum',
            'Skol',
        ]);
        expect(products[2].variations).toEqual([
            { id: expect.any(String), name: 'Dose', price: 19.99 },
            { id: expect.any(String), name: 'Litro', price: 150 },
        ]);
    });

    it.each([0, -1, 1.999])('recusa preço %d', async (price) => {
        const response = await establishment.owner.call(
            'POST',
            `/products/${menu.skol.id}/variations`,
            { name: 'Litrão', price },
        );

        expect(response.statusCode).toBe(400);
    });

    it('altera, desativa e recusa variação repetida', async () => {
        const { owner } = establishment;
        const url = `/products/${menu.skol.id}/variations`;

        expect(
            (await owner.call('POST', url, { name: 'Litrão', price: 22 }))
                .statusCode,
        ).toBe(201);
        expect(
            (await owner.call('POST', url, { name: 'LITRÃO', price: 22 }))
                .statusCode,
        ).toBe(409);
        await owner.call('PUT', `${url}/${menu.skol.variationId}`, {
            name: '600ml',
            price: 16.5,
        });
        await owner.call('PUT', `/products/${menu.skol.id}`, {
            categoryId: menu.categoryId,
            name: 'Skol gelada',
            destination: 'DIRECT',
            imageUrl: 'https://exemplo.com/skol.png',
        });

        const product = (
            await owner.call('GET', `/products/${menu.skol.id}`)
        ).json();
        expect(product).toMatchObject({
            name: 'Skol gelada',
            imageUrl: 'https://exemplo.com/skol.png',
            variations: [
                { name: '600ml', price: 16.5 },
                { name: 'Litrão', price: 22 },
            ],
        });

        await owner.call('PATCH', `${url}/${menu.skol.variationId}/active`, {
            active: false,
        });
        const skol = (await readMenu()).find(
            ({ id }: { id: string }) => id === menu.skol.id,
        );
        expect(skol.variations).toHaveLength(1);
    });

    it('deixa a cozinha só marcar produto em falta', async () => {
        const { kitchen, waiter } = establishment;
        const url = `/products/${menu.fries.id}`;

        const marked = await kitchen.call('PATCH', `${url}/availability`, {
            available: false,
        });

        expect(marked.statusCode).toBe(200);
        expect((await readMenu(kitchen))[0]).toMatchObject({
            name: 'Batata frita',
            available: false,
        });

        const forbidden = await Promise.all([
            kitchen.call('PATCH', `${url}/active`, { active: false }),
            kitchen.call('PUT', `${url}/variations/${menu.fries.variationId}`, {
                name: 'Única',
                price: 1,
            }),
            waiter.call('PATCH', `${url}/availability`, { available: true }),
            waiter.call('POST', '/products', {}),
        ]);
        expect(forbidden.map((response) => response.statusCode)).toEqual([
            403, 403, 403, 403,
        ]);
    });

    it('esconde os produtos de uma categoria desativada e isola estabelecimentos', async () => {
        const { owner } = establishment;
        const other = await createTestEstablishment();

        expect(await readMenu(other.waiter)).toEqual([]);
        expect(
            (await other.owner.call('GET', `/products/${menu.skol.id}`))
                .statusCode,
        ).toBe(404);
        expect(
            (
                await other.owner.call('POST', '/products', {
                    categoryId: menu.categoryId,
                    name: 'Intruso',
                    destination: 'DIRECT',
                    variations: [{ name: 'Única', price: 1 }],
                })
            ).statusCode,
        ).toBe(404);

        await owner.call('PATCH', `/categories/${menu.categoryId}/active`, {
            active: false,
        });
        expect(await readMenu()).toEqual([]);
        expect((await owner.call('GET', '/products')).json()).toHaveLength(3);
    });

    it('não grava o produto quando uma variação falha', async () => {
        const repository = new PostgresProductsRepository(connection);
        const repeated = () =>
            new ProductVariation({ name: 'Dose', priceCents: 100 });
        const product = new Product({
            establishmentId: establishment.id,
            categoryId: menu.categoryId,
            name: 'Pela metade',
            description: null,
            destination: 'DIRECT',
            imageUrl: null,
            variations: [repeated(), repeated()],
        });

        await expect(
            new KnexTransactionProvider(connection).runInTransaction(() =>
                repository.save(product),
            ),
        ).rejects.toThrow('Já existe uma variação com esse nome no produto');
        await expect(
            repository.findById(product.id, establishment.id),
        ).resolves.toBeNull();
    });
});
