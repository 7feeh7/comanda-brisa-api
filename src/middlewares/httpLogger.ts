import type { FastifyReply, FastifyRequest } from 'fastify';
import type { ILoggerProvider } from '@/providers/ILoggerProvider';
import { describeRoute } from './requestRoute';

export function createHttpLogger(logger: ILoggerProvider) {
    return async function httpLogger(
        request: FastifyRequest,
        reply: FastifyReply,
    ): Promise<void> {
        logger.info('Requisição concluída', {
            requestId: request.id,
            method: request.method,
            route: describeRoute(request),
            statusCode: reply.statusCode,
            durationMs: Math.round(reply.elapsedTime),
        });
    };
}
