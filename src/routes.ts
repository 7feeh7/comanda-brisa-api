import type { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { checkHealthController } from '@/useCases/CheckHealth';
import {
    checkHealthResponseSchema,
    checkHealthUnavailableResponseSchema,
} from '@/useCases/CheckHealth/CheckHealthSchema';

export async function routes(app: FastifyInstance): Promise<void> {
    const router = app.withTypeProvider<ZodTypeProvider>();

    router.get(
        '/health',
        {
            schema: {
                summary: 'Verifica se a API e o banco estão no ar',
                tags: ['Sistema'],
                response: {
                    200: checkHealthResponseSchema,
                    503: checkHealthUnavailableResponseSchema,
                },
            },
        },
        (request, reply) => checkHealthController.handle(request, reply),
    );
}
