import { describe, expect, it, vi } from 'vitest';
import { ServiceUnavailableError } from '@/errors/ServiceUnavailableError';
import { CheckHealthUseCase } from './CheckHealthUseCase';

describe('CheckHealthUseCase', () => {
    it('informa que a API e o banco estão no ar', async () => {
        const sut = new CheckHealthUseCase({
            ensureAvailable: vi.fn().mockResolvedValue(undefined),
        });

        const result = await sut.execute();

        expect(result).toEqual({ status: 'ok', database: 'ok' });
    });

    it('lança ServiceUnavailableError com a causa original quando o banco não responde', async () => {
        const failure = new Error('connection refused');
        const sut = new CheckHealthUseCase({
            ensureAvailable: vi.fn().mockRejectedValue(failure),
        });

        const error = await sut.execute().catch((caught: unknown) => caught);

        expect(error).toBeInstanceOf(ServiceUnavailableError);
        expect(error).toMatchObject({
            message: 'Banco de dados indisponível',
            cause: failure,
        });
    });
});
