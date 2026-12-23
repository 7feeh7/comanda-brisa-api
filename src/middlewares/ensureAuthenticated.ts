import type { FastifyRequest } from 'fastify';
import { UnauthorizedError } from '@/errors/UnauthorizedError';
import type { ITokenProvider } from '@/providers/ITokenProvider';

const BEARER_TOKEN = /^Bearer (\S+)$/i;

export function createEnsureAuthenticated(tokenProvider: ITokenProvider) {
    return async function ensureAuthenticated(
        request: FastifyRequest,
    ): Promise<void> {
        if (request.routeOptions.config.public) {
            return;
        }

        const token = BEARER_TOKEN.exec(
            request.headers.authorization ?? '',
        )?.[1];
        const payload = token ? tokenProvider.verifyAccessToken(token) : null;

        if (!payload) {
            throw new UnauthorizedError('Token ausente, inválido ou vencido');
        }

        request.auth = payload;
    };
}
