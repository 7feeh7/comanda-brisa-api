import type { RouteOptions } from 'fastify';

export function ensureAccessDeclared({
    config,
    method,
    url,
}: RouteOptions): void {
    const hasRoles = (config?.roles?.length ?? 0) > 0;
    const isPublic = config?.public === true;

    if (hasRoles === isPublic) {
        throw new Error(
            `A rota ${method} ${url} deve declarar "public: true" ou a lista "roles"`,
        );
    }
}
