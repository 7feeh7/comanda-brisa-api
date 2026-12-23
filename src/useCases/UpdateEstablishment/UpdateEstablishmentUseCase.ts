import { NotFoundError } from '@/errors/NotFoundError';
import { ValidationError } from '@/errors/ValidationError';
import type { IEstablishmentsRepository } from '@/repositories/IEstablishmentsRepository';
import type { IUpdateEstablishmentRequestDTO } from './UpdateEstablishmentDTO';

const MAX_PERCENT = 100;

export class UpdateEstablishmentUseCase {
    constructor(
        private readonly establishmentsRepository: IEstablishmentsRepository,
    ) {}

    async execute({
        establishmentId,
        name,
        city,
        serviceFeePercent,
    }: IUpdateEstablishmentRequestDTO & {
        establishmentId: string;
    }): Promise<void> {
        if (serviceFeePercent < 0 || serviceFeePercent > MAX_PERCENT) {
            throw new ValidationError(
                'A taxa de serviço deve estar entre 0 e 100',
            );
        }

        const establishment =
            await this.establishmentsRepository.findById(establishmentId);

        if (!establishment) {
            throw new NotFoundError('Estabelecimento não encontrado');
        }

        establishment.name = name;
        establishment.city = city ?? null;
        establishment.serviceFeeBasisPoints = Math.round(
            serviceFeePercent * 100,
        );
        await this.establishmentsRepository.update(establishment);
    }
}
