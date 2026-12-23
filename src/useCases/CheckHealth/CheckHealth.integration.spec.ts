import { afterAll, describe, expect, it } from 'vitest';
import { app } from '@/app';
import { connection } from '@/database/connection';

describe('GET /health', () => {
    afterAll(() => app.close());

    it('responde 200 com o banco no ar', async () => {
        const response = await app.inject({ method: 'GET', url: '/health' });

        expect(response.statusCode).toBe(200);
        expect(response.json()).toEqual({ status: 'ok', database: 'ok' });
    });

    it('encerra a conexão com o banco quando a API fecha', async () => {
        await app.close();

        await expect(connection.raw('SELECT 1')).rejects.toThrow();
    });
});
