import { describe, expect, it } from 'vitest';
import type { IEstablishmentsRepository } from '@/repositories/IEstablishmentsRepository';
import { ESTABLISHMENT_ID, makeEstablishment } from '@/tests/factories';
import { mockOf } from '@/tests/mocks';
import { GetEstablishmentUseCase } from './GetEstablishmentUseCase';

describe('GetEstablishmentUseCase', () => {
    it('devolve os dados com a taxa em percentual', async () => {
        const establishments = mockOf<IEstablishmentsRepository>();
        establishments.findById.mockResolvedValue(
            makeEstablishment({ serviceFeeBasisPoints: 1250 }),
        );

        await expect(
            new GetEstablishmentUseCase(establishments).execute({
                establishmentId: ESTABLISHMENT_ID,
            }),
        ).resolves.toEqual({
            id: ESTABLISHMENT_ID,
            name: 'Barraca da Brisa',
            city: null,
            serviceFeePercent: 12.5,
        });
    });
});
