import type { FastifyRequest } from 'fastify';

export function describeRoute(request: FastifyRequest): string {
    return request.routeOptions?.url ?? request.url.split('?')[0];
}
