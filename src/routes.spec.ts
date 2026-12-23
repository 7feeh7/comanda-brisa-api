import { type FastifyInstance, fastify } from 'fastify';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { configureValidation } from '@/config/validation';
import { createErrorHandler } from '@/middlewares/errorHandler';
import { routes } from './routes';

const { runQuery } = vi.hoisted(() => ({ runQuery: vi.fn() }));

vi.mock('@/database/connection', () => ({
    connection: { raw: () => ({ timeout: runQuery }) },
}));

vi.mock('@/config/env', () => ({
    env: {
        logLevel: 'silent',
        jwtSecret: 'segredo-de-teste-com-32-caracteres',
        jwtExpiresInSeconds: 900,
        jwtRefreshExpiresInSeconds: 3600,
        loginMaxAttempts: 5,
        loginLockMinutes: 15,
    },
}));

function makeApp(): FastifyInstance {
    const app = fastify();

    configureValidation(app);
    app.setErrorHandler(
        createErrorHandler({ info: vi.fn(), warn: vi.fn(), error: vi.fn() }),
    );
    app.register(routes);

    return app;
}

describe('routes', () => {
    beforeEach(() => {
        runQuery.mockReset();
    });

    it('responde 200 em GET /health quando o banco responde', async () => {
        runQuery.mockResolvedValue(undefined);

        const response = await makeApp().inject({
            method: 'GET',
            url: '/health',
        });

        expect(response.statusCode).toBe(200);
        expect(response.json()).toEqual({ status: 'ok', database: 'ok' });
    });

    it('responde 503 em GET /health, sem expor a causa, quando o banco não responde', async () => {
        runQuery.mockRejectedValue(new Error('ECONNREFUSED 10.0.0.5:5432'));

        const response = await makeApp().inject({
            method: 'GET',
            url: '/health',
        });

        expect(response.statusCode).toBe(503);
        expect(response.json()).toEqual({
            message: 'Banco de dados indisponível',
        });
    });

    it('responde 401 sem token em toda rota que não é pública', async () => {
        const app = fastify();
        const protectedRoutes: { method: string; url: string }[] = [];

        configureValidation(app);
        app.setErrorHandler(
            createErrorHandler({
                info: vi.fn(),
                warn: vi.fn(),
                error: vi.fn(),
            }),
        );
        app.addHook('onRoute', ({ method, url, config }) => {
            if (!config?.public) {
                protectedRoutes.push({ method: String(method), url });
            }
        });
        await app.register(routes);

        expect(protectedRoutes.length).toBeGreaterThan(40);

        for (const { method, url } of protectedRoutes) {
            const response = await app.inject({
                method: method as 'GET',
                url,
            });

            expect(response.statusCode, `${method} ${url}`).toBe(401);
        }
    });
});
