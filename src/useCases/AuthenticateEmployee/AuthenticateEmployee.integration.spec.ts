import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { app } from '@/app';
import { connection } from '@/database/connection';
import { PostgresEmployeesRepository } from '@/repositories/implementations/PostgresEmployeesRepository';
import {
    call,
    createTestEstablishment,
    PINS,
    randomPhone,
} from '@/tests/integration';

const INVALID = { message: 'Telefone ou PIN inválidos' };
const WRONG_PIN = '8163';

describe('sessão', () => {
    let establishment: Awaited<ReturnType<typeof createTestEstablishment>>;

    beforeEach(async () => {
        establishment = await createTestEstablishment();
    });

    afterAll(() => app.close());

    function login(pin: string, phone = establishment.waiter.phone) {
        return call('POST', '/login', { body: { phone, pin } });
    }

    it('entra, consulta o perfil e renova a sessão', async () => {
        const session = await login(PINS.WAITER);

        expect(session.statusCode).toBe(200);
        expect(session.json()).toMatchObject({
            expires_in: expect.any(Number),
            user: { role: 'WAITER', establishmentId: establishment.id },
        });

        const profile = await call('GET', '/me', {
            token: session.json().access_token,
        });
        expect(profile.json()).toEqual({
            id: establishment.waiter.id,
            name: 'Funcionário WAITER',
            phone: establishment.waiter.phone,
            role: 'WAITER',
            establishment: { id: establishment.id, name: 'Barraca de teste' },
        });

        const refreshToken = session.json().refresh_token;
        const refreshed = await call('POST', '/refresh', {
            body: { refresh_token: refreshToken },
        });
        expect(refreshed.statusCode).toBe(200);
        expect(
            (await call('GET', '/me', { token: refreshToken })).statusCode,
        ).toBe(401);
    });

    it('responde o mesmo 401 para telefone desconhecido e PIN errado', async () => {
        const unknownPhone = await login(PINS.WAITER, randomPhone());
        const wrongPin = await login(WRONG_PIN);

        expect(unknownPhone.statusCode).toBe(401);
        expect(wrongPin.statusCode).toBe(401);
        expect(unknownPhone.json()).toEqual(INVALID);
        expect(wrongPin.json()).toEqual(INVALID);
    });

    it('conta todas as tentativas feitas ao mesmo tempo', async () => {
        const repository = new PostgresEmployeesRepository(connection);

        const counters = await Promise.all(
            Array.from({ length: 10 }, () =>
                repository.registerLoginAttempt(
                    establishment.waiter.id,
                    establishment.id,
                    new Date(),
                ),
            ),
        );

        expect(counters.sort((a, b) => Number(a) - Number(b))).toEqual([
            1, 2, 3, 4, 5, 6, 7, 8, 9, 10,
        ]);
    });

    it('bloqueia depois de dez logins errados simultâneos, mantém a sessão aberta e libera com o fim do prazo', async () => {
        const session = (await login(PINS.WAITER)).json();
        const responses = await Promise.all(
            Array.from({ length: 10 }, () => login(WRONG_PIN)),
        );
        const readEmployee = () =>
            connection('employees')
                .where({ id: establishment.waiter.id })
                .first();

        expect(responses.map((response) => response.statusCode)).toEqual(
            Array(10).fill(401),
        );
        expect((await readEmployee()).locked_until.getTime()).toBeGreaterThan(
            Date.now(),
        );
        expect((await login(PINS.WAITER)).json()).toEqual(INVALID);
        expect(
            (await call('GET', '/me', { token: session.access_token }))
                .statusCode,
        ).toBe(200);
        expect(
            (
                await call('POST', '/refresh', {
                    body: { refresh_token: session.refresh_token },
                })
            ).statusCode,
        ).toBe(200);

        await connection('employees')
            .where({ id: establishment.waiter.id })
            .update({ locked_until: new Date(Date.now() - 1000) });

        expect((await login(PINS.WAITER)).statusCode).toBe(200);
        expect(await readEmployee()).toMatchObject({
            failed_login_attempts: 0,
            locked_until: null,
        });
    });

    it('documenta as rotas em /docs, com o esquema de token e as rotas públicas sem ele', async () => {
        const docs = await call('GET', '/docs/');
        const { paths, components } = (
            app as unknown as { swagger(): Record<string, never> }
        ).swagger() as unknown as {
            paths: Record<string, Record<string, { security?: unknown[] }>>;
            components: { securitySchemes: Record<string, unknown> };
        };

        expect(docs.statusCode).toBe(200);
        expect(components.securitySchemes.accessToken).toMatchObject({
            scheme: 'bearer',
        });
        expect(paths['/login'].post.security).toEqual([]);
        expect(paths['/me'].get.security).toBeUndefined();
    });
});
