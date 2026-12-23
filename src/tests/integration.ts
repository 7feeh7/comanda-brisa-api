import { randomInt, randomUUID } from 'node:crypto';
import type { InjectOptions } from 'fastify';
import { app } from '@/app';
import { connection } from '@/database/connection';
import { Employee, type EmployeeRole } from '@/entities/Employee';
import { BcryptHashProvider } from '@/providers/implementations/BcryptHashProvider';
import { tokenProvider } from '@/providers/tokenProvider';
import { PostgresEmployeesRepository } from '@/repositories/implementations/PostgresEmployeesRepository';

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH';

export const PINS: Record<EmployeeRole, string> = {
    OWNER: '274913',
    WAITER: '2749',
    KITCHEN: '9472',
};

export function randomPhone(): string {
    return `55${randomInt(10 ** 10, 10 ** 11)}`;
}

export function call(
    method: Method,
    url: string,
    { token, body }: { token?: string; body?: InjectOptions['payload'] } = {},
) {
    return app.inject({
        method,
        url,
        headers: token ? { authorization: `Bearer ${token}` } : {},
        payload: body,
    });
}

async function createEmployee(establishmentId: string, role: EmployeeRole) {
    const employee = new Employee({
        establishmentId,
        name: `Funcionário ${role}`,
        phone: randomPhone(),
        pinHash: await new BcryptHashProvider().hash(PINS[role]),
        role,
    });
    await new PostgresEmployeesRepository(connection).save(employee);
    const token = tokenProvider.generateAccessToken({
        employeeId: employee.id,
        establishmentId,
        role,
    });

    return {
        id: employee.id,
        phone: employee.phone,
        token,
        call: (method: Method, url: string, body?: InjectOptions['payload']) =>
            call(method, url, { token, body }),
    };
}

/** Cada teste usa o próprio estabelecimento: o banco é compartilhado e não é limpo. */
export async function createTestEstablishment() {
    const id = randomUUID();
    await connection('establishments').insert({ id, name: 'Barraca de teste' });
    const [owner, waiter, kitchen] = await Promise.all([
        createEmployee(id, 'OWNER'),
        createEmployee(id, 'WAITER'),
        createEmployee(id, 'KITCHEN'),
    ]);

    return { id, owner, waiter, kitchen };
}

type TestEstablishment = Awaited<ReturnType<typeof createTestEstablishment>>;

export async function createTestTable(
    { owner }: TestEstablishment,
    identifier = '7',
): Promise<string> {
    await owner.call('POST', '/tables', { identifier });
    const tables: { id: string; identifier: string }[] = (
        await owner.call('GET', '/tables')
    ).json();

    return tables.find((table) => table.identifier === identifier)?.id ?? '';
}

export interface ITestProduct {
    id: string;
    variationId: string;
}

/** Skol (DIRECT, 15,00), Caipirinha (COUNTER, 20,00) e Batata frita (KITCHEN, 35,00). */
export async function createTestMenu({ owner }: TestEstablishment) {
    await owner.call('POST', '/categories', { name: 'Cardápio' });
    const [category] = (await owner.call('GET', '/categories')).json();
    const products = [
        ['Skol', 'DIRECT', 15],
        ['Caipirinha', 'COUNTER', 20],
        ['Batata frita', 'KITCHEN', 35],
    ] as const;

    for (const [name, destination, price] of products) {
        await owner.call('POST', '/products', {
            categoryId: category.id,
            name,
            destination,
            variations: [{ name: 'Única', price }],
        });
    }

    const listed: { id: string; name: string; variations: { id: string }[] }[] =
        (await owner.call('GET', '/products')).json();
    const productOf = (name: string): ITestProduct => {
        const product = listed.find((candidate) => candidate.name === name);

        if (!product) {
            throw new Error(`Produto de teste não criado: ${name}`);
        }

        return { id: product.id, variationId: product.variations[0].id };
    };

    return {
        categoryId: category.id as string,
        skol: productOf('Skol'),
        caipirinha: productOf('Caipirinha'),
        fries: productOf('Batata frita'),
    };
}

export function orderBody(
    tableId: string,
    products: ITestProduct[],
    id: string = randomUUID(),
) {
    return {
        id,
        tableId,
        items: products.map(({ variationId }) => ({
            productVariationId: variationId,
            quantity: 1,
        })),
    };
}

/** Lança e entrega um pedido, e devolve o id da comanda. */
export async function createDeliveredBill(
    { owner, waiter }: TestEstablishment,
    tableId: string,
    products: ITestProduct[],
): Promise<string> {
    const body = orderBody(tableId, products);
    await waiter.call('POST', '/orders', body);
    const order = (await waiter.call('GET', `/orders/${body.id}`)).json();

    for (const item of order.items) {
        if (item.destination !== 'DIRECT') {
            await owner.call('PATCH', `/order-items/${item.id}/start`);
            await owner.call('PATCH', `/order-items/${item.id}/ready`);
        }
    }

    await waiter.call('POST', '/order-items/deliver', {
        ids: order.items.map((item: { id: string }) => item.id),
    });

    return order.billId;
}
