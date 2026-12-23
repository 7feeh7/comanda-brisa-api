import { describe, expect, it } from 'vitest';
import { CheckHealthUseCase } from './CheckHealthUseCase';

describe('CheckHealthUseCase', () => {
    it('informa que a API está no ar', async () => {
        const sut = new CheckHealthUseCase();

        const result = await sut.execute();

        expect(result).toEqual({ status: 'ok' });
    });
});
