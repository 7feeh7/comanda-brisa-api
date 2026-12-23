import type { FastifyRequest } from 'fastify';
import { ForbiddenError } from '@/errors/ForbiddenError';

export async function ensureRole(request: FastifyRequest): Promise<void> {
    const { config } = request.routeOptions;

    if (config.public) {
        return;
    }

    if (!config.roles?.includes(request.auth.role)) {
        throw new ForbiddenError('Seu perfil não tem permissão para esta ação');
    }
}
