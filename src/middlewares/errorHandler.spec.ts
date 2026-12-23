import { type FastifyInstance, fastify } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { configureValidation } from '@/config/validation';
import { AppError } from '@/errors/AppError';
import { ConflictError } from '@/errors/ConflictError';
import { ForbiddenError } from '@/errors/ForbiddenError';
import { NotFoundError } from '@/errors/NotFoundError';
import { ServiceUnavailableError } from '@/errors/ServiceUnavailableError';
import { UnauthorizedError } from '@/errors/UnauthorizedError';
import { ValidationError } from '@/errors/ValidationError';
import type { ILoggerProvider } from '@/providers/ILoggerProvider';
import { createErrorHandler } from './errorHandler';

const INTERNAL_ERROR_BODY = { message: 'Erro interno do servidor' };

function makeLogger(): ILoggerProvider {
    return { info: vi.fn(), warn: vi.fn(), error: vi.fn() };
}

function makeApp(logger: ILoggerProvider, failure?: unknown): FastifyInstance {
    const errorHandler = createErrorHandler(logger);
    const app = fastify({ frameworkErrors: errorHandler });

    configureValidation(app);
    app.setErrorHandler(errorHandler);

    app.get('/falha', async () => {
        throw failure;
    });

    const router = app.withTypeProvider<ZodTypeProvider>();

    router.post(
        '/produtos',
        { schema: { body: z.object({ name: z.string().min(3) }) } },
        async () => ({ created: true }),
    );

    router.post(
        '/pedidos',
        {
            schema: {
                body: z.object({
                    items: z.array(z.object({ quantity: z.number() })),
                }),
            },
        },
        async () => ({ created: true }),
    );

    router.get(
        '/fora-do-schema',
        {
            schema: {
                response: { 200: z.object({ status: z.literal('ok') }) },
            },
        },
        // @ts-expect-error resposta fora do schema, para exercitar o erro de serialização
        async () => ({ status: 'quebrado' }),
    );

    return app;
}

describe('errorHandler', () => {
    it.each([
        [new ValidationError('Quantidade inválida'), 400],
        [new UnauthorizedError('Telefone ou PIN inválidos'), 401],
        [new ForbiddenError('Perfil sem permissão'), 403],
        [new NotFoundError('Mesa não encontrada'), 404],
        [new ConflictError('Telefone já cadastrado'), 409],
    ])(
        'responde o erro de regra "%s" com status %i e a mensagem original',
        async (failure, status) => {
            const logger = makeLogger();
            const app = makeApp(logger, failure);

            const response = await app.inject({ method: 'GET', url: '/falha' });

            expect(response.statusCode).toBe(status);
            expect(response.json()).toEqual({ message: failure.message });
            expect(logger.error).not.toHaveBeenCalled();
        },
    );

    it('responde 503 com a mensagem original e registra no log quando um serviço está indisponível', async () => {
        const logger = makeLogger();
        const failure = new ServiceUnavailableError(
            'Banco de dados indisponível',
        );
        const app = makeApp(logger, failure);

        const response = await app.inject({ method: 'GET', url: '/falha' });

        expect(response.statusCode).toBe(503);
        expect(response.json()).toEqual({ message: failure.message });
        expect(logger.error).toHaveBeenCalledWith(
            'Falha ao atender a requisição',
            expect.objectContaining({ err: failure }),
        );
    });

    it('responde 400 em português, dizendo o campo, quando o corpo não passa no schema', async () => {
        const app = makeApp(makeLogger());

        const response = await app.inject({
            method: 'POST',
            url: '/produtos',
            payload: { name: 'ab' },
        });

        expect(response.statusCode).toBe(400);
        expect(response.json()).toEqual({
            message: expect.stringMatching(
                /^Dados inválidos: name: Pequeno demais: .*3 caracteres/,
            ),
        });
    });

    it('aponta o caminho completo quando o campo inválido está dentro de uma lista', async () => {
        const app = makeApp(makeLogger());

        const response = await app.inject({
            method: 'POST',
            url: '/pedidos',
            payload: { items: [{ quantity: 1 }, { quantity: 'duas' }] },
        });

        expect(response.statusCode).toBe(400);
        expect(response.json().message).toMatch(
            /^Dados inválidos: items\.1\.quantity: /,
        );
    });

    it('responde 400 falando da requisição quando o corpo não é enviado', async () => {
        const app = makeApp(makeLogger());

        const response = await app.inject({ method: 'POST', url: '/produtos' });

        expect(response.statusCode).toBe(400);
        expect(response.json().message).toMatch(
            /^Dados inválidos: requisição: /,
        );
    });

    it('responde 400 sem repassar a mensagem em inglês quando o JSON é malformado', async () => {
        const logger = makeLogger();
        const app = makeApp(logger);

        const response = await app.inject({
            method: 'POST',
            url: '/produtos',
            headers: { 'content-type': 'application/json' },
            payload: '{ "name": ',
        });

        expect(response.statusCode).toBe(400);
        expect(response.json()).toEqual({ message: 'Requisição inválida' });
        expect(logger.error).not.toHaveBeenCalled();
    });

    it('responde 400 no formato da API quando a URL é malformada', async () => {
        const app = makeApp(makeLogger());

        const response = await app.inject({ method: 'GET', url: '/%E0%A4%A' });

        expect(response.statusCode).toBe(400);
        expect(response.json()).toEqual({ message: 'Requisição inválida' });
    });

    it('responde 500 genérico e registra no log o erro inesperado, sem a query string', async () => {
        const logger = makeLogger();
        const failure = new Error('connection refused 10.0.0.5:5432');
        const app = makeApp(logger, failure);

        const response = await app.inject({
            method: 'GET',
            url: '/falha?pin=1234',
        });

        expect(response.statusCode).toBe(500);
        expect(response.json()).toEqual(INTERNAL_ERROR_BODY);
        expect(logger.error).toHaveBeenCalledWith(
            'Falha ao atender a requisição',
            {
                requestId: expect.any(String),
                method: 'GET',
                route: '/falha',
                err: failure,
            },
        );
    });

    it('trata como erro interno um erro comum que traz statusCode 401, em vez de repassar o status', async () => {
        const logger = makeLogger();
        const failure = Object.assign(
            new Error('token da biblioteca expirou'),
            {
                statusCode: 401,
            },
        );
        const app = makeApp(logger, failure);

        const response = await app.inject({ method: 'GET', url: '/falha' });

        expect(response.statusCode).toBe(500);
        expect(response.json()).toEqual(INTERNAL_ERROR_BODY);
        expect(logger.error).toHaveBeenCalledTimes(1);
    });

    it('trata como erro interno um erro da aplicação sem status mapeado', async () => {
        const logger = makeLogger();
        const app = makeApp(logger, new AppError('Erro sem classe própria'));

        const response = await app.inject({ method: 'GET', url: '/falha' });

        expect(response.statusCode).toBe(500);
        expect(response.json()).toEqual(INTERNAL_ERROR_BODY);
        expect(logger.error).toHaveBeenCalledTimes(1);
    });

    it('responde 500 e registra no log quando a resposta da rota não segue o schema', async () => {
        const logger = makeLogger();
        const app = makeApp(logger);

        const response = await app.inject({
            method: 'GET',
            url: '/fora-do-schema',
        });

        expect(response.statusCode).toBe(500);
        expect(response.json()).toEqual(INTERNAL_ERROR_BODY);
        expect(logger.error).toHaveBeenCalledTimes(1);
    });
});
