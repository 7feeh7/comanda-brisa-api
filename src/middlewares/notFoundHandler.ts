import type { FastifyReply, FastifyRequest } from 'fastify';

export function notFoundHandler(
    _request: FastifyRequest,
    reply: FastifyReply,
): FastifyReply {
    return reply.status(404).send({ message: 'Rota não encontrada' });
}
