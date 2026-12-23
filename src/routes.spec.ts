import { fastify } from 'fastify';
import { describe, expect, it } from 'vitest';
import { configureValidation } from '@/config/validation';
import { routes } from './routes';

describe('routes', () => {
    it('responde 200 com status ok em GET /health', async () => {
        const app = fastify();
        configureValidation(app);
        app.register(routes);

        const response = await app.inject({ method: 'GET', url: '/health' });

        expect(response.statusCode).toBe(200);
        expect(response.json()).toEqual({ status: 'ok' });
    });
});
