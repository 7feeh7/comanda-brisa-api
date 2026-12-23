import { type FastifyInstance, fastify } from 'fastify';
import { describe, expect, it, vi } from 'vitest';
import type { ILoggerProvider } from '@/providers/ILoggerProvider';
import { createHttpLogger } from './httpLogger';

function makeLogger(): ILoggerProvider {
    return { info: vi.fn(), warn: vi.fn(), error: vi.fn() };
}

function makeApp(logger: ILoggerProvider): FastifyInstance {
    const app = fastify({ genReqId: () => 'req-teste' });

    app.addHook('onResponse', createHttpLogger(logger));
    app.get('/mesas/:id', async () => ({ ok: true }));

    return app;
}

describe('httpLogger', () => {
    it('registra id, método, padrão da rota, status e duração de uma requisição atendida', async () => {
        const logger = makeLogger();
        const app = makeApp(logger);

        await app.inject({ method: 'GET', url: '/mesas/42?expand=comanda' });

        expect(logger.info).toHaveBeenCalledWith('Requisição concluída', {
            requestId: 'req-teste',
            method: 'GET',
            route: '/mesas/:id',
            statusCode: 200,
            durationMs: expect.any(Number),
        });
    });

    it('registra o caminho sem a query string quando a rota não existe', async () => {
        const logger = makeLogger();
        const app = makeApp(logger);

        await app.inject({ method: 'GET', url: '/nao-existe?token=abc' });

        expect(logger.info).toHaveBeenCalledWith(
            'Requisição concluída',
            expect.objectContaining({ route: '/nao-existe', statusCode: 404 }),
        );
    });
});
