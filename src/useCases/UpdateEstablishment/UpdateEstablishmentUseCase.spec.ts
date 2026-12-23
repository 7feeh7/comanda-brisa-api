import { describe, expect, it } from 'vitest';
import type { IEstablishmentsRepository } from '@/repositories/IEstablishmentsRepository';
import { ESTABLISHMENT_ID, makeEstablishment } from '@/tests/factories';
import { mockOf } from '@/tests/mocks';
import { UpdateEstablishmentUseCase } from './UpdateEstablishmentUseCase';

const INPUT = {
    establishmentId: ESTABLISHMENT_ID,
    name: 'Barraca Nova',
    city: 'Ubatuba',
    serviceFeePercent: 12.35,
};

function setup() {
    const establishments = mockOf<IEstablishmentsRepository>();
    establishments.findById.mockResolvedValue(makeEstablishment());

    return {
        establishments,
        sut: new UpdateEstablishmentUseCase(establishments),
    };
}

describe('UpdateEstablishmentUseCase', () => {
    it.each([
        [12.35, 1235],
        [0, 0],
        [100, 10000],
    ])(
        'grava a taxa de %d%% como %i pontos-base',
        async (serviceFeePercent, basisPoints) => {
            const { sut, establishments } = setup();

            await sut.execute({ ...INPUT, serviceFeePercent });

            expect(establishments.update.mock.calls[0][0]).toMatchObject({
                name: 'Barraca Nova',
                city: 'Ubatuba',
                serviceFeeBasisPoints: basisPoints,
            });
        },
    );

    it.each([-0.01, 100.01])(
        'recusa a taxa de %d%%',
        async (serviceFeePercent) => {
            const { sut, establishments } = setup();

            await expect(
                sut.execute({ ...INPUT, serviceFeePercent }),
            ).rejects.toThrow('A taxa de serviço deve estar entre 0 e 100');
            expect(establishments.update).not.toHaveBeenCalled();
        },
    );
});
