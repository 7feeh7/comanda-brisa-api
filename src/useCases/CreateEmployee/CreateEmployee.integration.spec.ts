import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { app } from '@/app';
import { connection } from '@/database/connection';
import {
    call,
    createTestEstablishment,
    PINS,
    randomPhone,
} from '@/tests/integration';

describe('gestão de funcionários', () => {
    let establishment: Awaited<ReturnType<typeof createTestEstablishment>>;

    beforeEach(async () => {
        establishment = await createTestEstablishment();
    });

    afterAll(() => app.close());

    function login(phone: string, pin: string) {
        return call('POST', '/login', { body: { phone, pin } });
    }

    it('cria um garçom que consegue entrar e recusa o telefone repetido em qualquer estabelecimento', async () => {
        const other = await createTestEstablishment();
        const body = {
            name: 'Beto',
            phone: randomPhone(),
            pin: '1357',
            role: 'WAITER',
        };

        const created = await establishment.owner.call(
            'POST',
            '/employees',
            body,
        );
        const repeated = await other.owner.call('POST', '/employees', body);

        expect(created.statusCode).toBe(201);
        expect(created.body).toBe('');
        expect((await login(body.phone, '1357')).statusCode).toBe(200);
        expect(repeated.statusCode).toBe(409);
        expect(repeated.json()).toEqual({ message: 'Telefone já cadastrado' });
    });

    it('lista por nome, com filtros, sem expor dados do PIN', async () => {
        const { owner } = establishment;
        await owner.call(
            'PATCH',
            `/employees/${establishment.waiter.id}/active`,
            {
                active: false,
            },
        );

        const all = (await owner.call('GET', '/employees')).json();
        const inactive = (
            await owner.call('GET', '/employees?active=false&role=WAITER')
        ).json();

        expect(all.map((employee: { name: string }) => employee.name)).toEqual([
            'Funcionário KITCHEN',
            'Funcionário OWNER',
            'Funcionário WAITER',
        ]);
        expect(inactive).toEqual([
            {
                id: establishment.waiter.id,
                name: 'Funcionário WAITER',
                phone: establishment.waiter.phone,
                role: 'WAITER',
                active: false,
                locked: false,
            },
        ]);
    });

    it('tira o acesso de quem foi desativado', async () => {
        const { owner, waiter } = establishment;
        const session = (await login(waiter.phone, PINS.WAITER)).json();

        await owner.call('PATCH', `/employees/${waiter.id}/active`, {
            active: false,
        });

        const refreshed = await call('POST', '/refresh', {
            body: { refresh_token: session.refresh_token },
        });
        expect(refreshed.statusCode).toBe(401);
        expect((await login(waiter.phone, PINS.WAITER)).statusCode).toBe(401);
    });

    it('redefine o PIN de um funcionário bloqueado, que volta a entrar', async () => {
        const { owner, waiter } = establishment;

        for (let attempt = 0; attempt < 5; attempt++) {
            await login(waiter.phone, '8163');
        }

        const url = `/employees/${waiter.id}`;
        expect((await owner.call('GET', url)).json().locked).toBe(true);

        await owner.call('PATCH', `${url}/pin`, { pin: '5820' });

        expect((await owner.call('GET', url)).json().locked).toBe(false);
        expect((await login(waiter.phone, '5820')).statusCode).toBe(200);
    });

    it('troca o próprio PIN', async () => {
        const { kitchen } = establishment;

        const changed = await kitchen.call('PATCH', '/me/pin', {
            currentPin: PINS.KITCHEN,
            newPin: '5820',
        });
        const wrong = await kitchen.call('PATCH', '/me/pin', {
            currentPin: PINS.KITCHEN,
            newPin: '1470',
        });

        expect(changed.statusCode).toBe(200);
        expect(wrong.statusCode).toBe(400);
        expect((await login(kitchen.phone, '5820')).statusCode).toBe(200);
    });

    it('nunca fica sem dono ativo, nem com dois donos se rebaixando ao mesmo tempo', async () => {
        const { owner, waiter } = establishment;
        const promoted = await owner.call('PUT', `/employees/${waiter.id}`, {
            name: 'Segundo dono',
            phone: waiter.phone,
            role: 'OWNER',
            pin: '975313',
        });
        const secondOwner = (await login(waiter.phone, '975313')).json();
        const demoteSelf = (token: string, id: string, phone: string) =>
            call('PUT', `/employees/${id}`, {
                token,
                body: { name: 'Ex-dono', phone, role: 'WAITER' },
            });

        const responses = await Promise.all([
            demoteSelf(owner.token, owner.id, owner.phone),
            demoteSelf(secondOwner.access_token, waiter.id, waiter.phone),
        ]);

        expect(promoted.statusCode).toBe(200);
        expect(responses.map((response) => response.statusCode).sort()).toEqual(
            [200, 409],
        );
        const activeOwners = await connection('employees').where({
            establishment_id: establishment.id,
            role: 'OWNER',
            active: true,
        });
        expect(activeOwners).toHaveLength(1);
    });

    it('responde 403 para garçom e cozinha e 404 para funcionário de outro estabelecimento', async () => {
        const other = await createTestEstablishment();

        for (const employee of [establishment.waiter, establishment.kitchen]) {
            expect((await employee.call('GET', '/employees')).statusCode).toBe(
                403,
            );
        }

        const url = `/employees/${other.waiter.id}`;
        const { owner } = establishment;
        const attempts = await Promise.all([
            owner.call('GET', url),
            owner.call('PUT', url, {
                name: 'Invasor',
                phone: randomPhone(),
                role: 'WAITER',
            }),
            owner.call('PATCH', `${url}/active`, { active: false }),
            owner.call('PATCH', `${url}/pin`, { pin: '5820' }),
        ]);
        expect(attempts.map((response) => response.statusCode)).toEqual([
            404, 404, 404, 404,
        ]);
    });

    it('impede o dono desativado de se reativar com o token que ainda vale', async () => {
        const { owner, waiter } = establishment;
        await owner.call('PUT', `/employees/${waiter.id}`, {
            name: 'Segundo dono',
            phone: waiter.phone,
            role: 'OWNER',
            pin: '975313',
        });
        const session = (await login(waiter.phone, '975313')).json();
        await owner.call('PATCH', `/employees/${waiter.id}/active`, {
            active: false,
        });

        const response = await call('PATCH', `/employees/${waiter.id}/active`, {
            token: session.access_token,
            body: { active: true },
        });

        expect(response.statusCode).toBe(403);
    });

    it('não põe os valores gravados na mensagem de erro do banco', async () => {
        const failure = connection('employees').insert({
            id: establishment.owner.id,
            pin_hash: 'hash-secreto',
        });

        const error = await failure.then(
            () => null,
            (caught: Error) => caught,
        );

        expect(error).toBeInstanceOf(Error);
        expect(error?.message).not.toContain('hash-secreto');
    });
});
