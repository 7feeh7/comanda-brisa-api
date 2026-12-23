import { randomUUID } from 'node:crypto';
import fastifyCors from '@fastify/cors';
import fastifySwagger from '@fastify/swagger';
import ScalarApiReference from '@scalar/fastify-api-reference';
import { fastify } from 'fastify';
import { jsonSchemaTransform } from 'fastify-type-provider-zod';
import { env } from '@/config/env';
import { configureValidation } from '@/config/validation';
import { connection } from '@/database/connection';
import { errorHandler, httpLogger, notFoundHandler } from '@/middlewares';
import { routes } from '@/routes';

const app = fastify({
    genReqId: () => randomUUID(),
    frameworkErrors: errorHandler,
});

configureValidation(app);

app.setErrorHandler(errorHandler);
app.setNotFoundHandler(notFoundHandler);
app.addHook('onResponse', httpLogger);
app.addHook('onClose', () => connection.destroy());

app.register(fastifyCors, {
    origin: env.corsOrigins,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
});

app.register(fastifySwagger, {
    openapi: {
        info: {
            title: 'Comanda Brisa API',
            description:
                'API de gestão de pedidos para barracas de praia: garçom, cozinha e dono.',
            version: '1.0.0',
        },
    },
    transform: jsonSchemaTransform,
});

app.register(ScalarApiReference, {
    routePrefix: '/docs',
});

app.register(routes);

export { app };
