import { type FastifyInstance, fastify } from 'fastify';
import { describe, expect, it, vi } from 'vitest';
import type { EmployeeRole } from '@/entities/Employee';
import { JwtTokenProvider } from '@/providers/implementations/JwtTokenProvider';
import { ensureAccessDeclared } from './ensureAccessDeclared';
import { createEnsureAuthenticated } from './ensureAuthenticated';
import { ensureRole } from './ensureRole';
import { createErrorHandler } from './errorHandler';

const tokenProvider = new JwtTokenProvider({
    secret: 'segredo-de-teste-com-32-caracteres',
    accessTokenExpiresInSeconds: 900,
    refreshTokenExpiresInSeconds: 3600,
});

const EMPLOYEE = { employeeId: 'funcionario-1', establishmentId: 'barraca-1' };

function makeApp(
    registerRoutes: (app: FastifyInstance) => void = () => undefined,
): FastifyInstance {
    const app = fastify();

    app.setErrorHandler(
        createErrorHandler({ info: vi.fn(), warn: vi.fn(), error: vi.fn() }),
    );
    app.get('/docs', async () => 'documentação');
    app.register(async (router) => {
        router.addHook('onRoute', ensureAccessDeclared);
        router.addHook('onRequest', createEnsureAuthenticated(tokenProvider));
        router.addHook('onRequest', ensureRole);
        router.get('/publica', { config: { public: true } }, async () => 'ok');
        router.get(
            '/dono',
            { config: { roles: ['OWNER'] } },
            async (request) => request.auth,
        );
        registerRoutes(router);
    });

    return app;
}

function get(url: string, authorization?: string) {
    return makeApp().inject({
        method: 'GET',
        url,
        headers: authorization ? { authorization } : {},
    });
}

function accessTokenOf(role: EmployeeRole): string {
    return `Bearer ${tokenProvider.generateAccessToken({ ...EMPLOYEE, role })}`;
}

describe('controle de acesso das rotas', () => {
    it.each([
        ['sem declaração', {}],
        ['com lista de perfis vazia', { roles: [] }],
        ['pública e com perfis', { public: true, roles: ['OWNER'] }],
    ] as const)('impede a API de subir com rota %s', async (_case, config) => {
        const app = makeApp((router) => {
            router.post('/sem-acesso', { config }, async () => 'ok');
        });

        await expect(app.ready()).rejects.toThrow(
            'A rota POST /sem-acesso deve declarar "public: true" ou a lista "roles"',
        );
    });

    it('atende rota pública e rota de fora do plugin sem token', async () => {
        expect((await get('/publica')).statusCode).toBe(200);
        expect((await get('/docs')).statusCode).toBe(200);
    });

    it.each([
        undefined,
        'Bearer abc',
        'Basic abc',
        'Bearer ',
        `Bearer ${tokenProvider.generateRefreshToken(EMPLOYEE)}`,
    ])(
        'responde 401 em rota protegida com authorization "%s"',
        async (authorization) => {
            const response = await get('/dono', authorization);

            expect(response.statusCode).toBe(401);
            expect(response.json()).toEqual({
                message: 'Token ausente, inválido ou vencido',
            });
        },
    );

    it('responde 403 para perfil fora da lista da rota', async () => {
        const response = await get('/dono', accessTokenOf('WAITER'));

        expect(response.statusCode).toBe(403);
        expect(response.json()).toEqual({
            message: 'Seu perfil não tem permissão para esta ação',
        });
    });

    it('entrega à rota os dados do token do perfil autorizado', async () => {
        const response = await get('/dono', accessTokenOf('OWNER'));

        expect(response.statusCode).toBe(200);
        expect(response.json()).toEqual({ ...EMPLOYEE, role: 'OWNER' });
    });
});
