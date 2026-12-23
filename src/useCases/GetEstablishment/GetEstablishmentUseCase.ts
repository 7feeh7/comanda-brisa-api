import { NotFoundError } from '@/errors/NotFoundError';
import type { IEstablishmentsRepository } from '@/repositories/IEstablishmentsRepository';
import type { IGetEstablishmentResponseDTO } from './GetEstablishmentDTO';

export class GetEstablishmentUseCase {
    constructor(
        private readonly establishmentsRepository: IEstablishmentsRepository,
    ) {}

    async execute({
        establishmentId,
    }: {
        establishmentId: string;
    }): Promise<IGetEstablishmentResponseDTO> {
        const establishment =
            await this.establishmentsRepository.findById(establishmentId);

        if (!establishment) {
            throw new NotFoundError('Estabelecimento não encontrado');
        }

        return {
            id: establishment.id,
            name: establishment.name,
            city: establishment.city,
            serviceFeePercent: establishment.serviceFeeBasisPoints / 100,
        };
    }
}
