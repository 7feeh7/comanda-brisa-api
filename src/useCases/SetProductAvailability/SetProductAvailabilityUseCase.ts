import { NotFoundError } from '@/errors/NotFoundError';
import type { IProductsRepository } from '@/repositories/IProductsRepository';
import type {
    ISetProductAvailabilityParamsDTO,
    ISetProductAvailabilityRequestDTO,
} from './SetProductAvailabilityDTO';

export class SetProductAvailabilityUseCase {
    constructor(private readonly productsRepository: IProductsRepository) {}

    async execute({
        id,
        establishmentId,
        available,
    }: ISetProductAvailabilityParamsDTO &
        ISetProductAvailabilityRequestDTO & {
            establishmentId: string;
        }): Promise<void> {
        const updated = await this.productsRepository.setAvailable(
            id,
            establishmentId,
            available,
        );

        if (!updated) {
            throw new NotFoundError('Produto não encontrado');
        }
    }
}
