import type { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { checkHealthController } from '@/useCases/CheckHealth';
import { checkHealthResponseSchema } from '@/useCases/CheckHealth/CheckHealthSchema';

export async function routes(app: FastifyInstance): Promise<void> {
    const router = app.withTypeProvider<ZodTypeProvider>();

    router.get(
        '/health',
        {
            schema: {
                summary: 'Verifica se a API está no ar',
                tags: ['Sistema'],
                response: { 200: checkHealthResponseSchema },
            },
        },
        (request, reply) => checkHealthController.handle(request, reply),
    );
}
