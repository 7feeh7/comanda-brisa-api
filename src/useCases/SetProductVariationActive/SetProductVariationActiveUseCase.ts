import { NotFoundError } from '@/errors/NotFoundError';
import type { IProductsRepository } from '@/repositories/IProductsRepository';
import type {
    ISetProductVariationActiveParamsDTO,
    ISetProductVariationActiveRequestDTO,
} from './SetProductVariationActiveDTO';

export class SetProductVariationActiveUseCase {
    constructor(private readonly productsRepository: IProductsRepository) {}

    async execute({
        id,
        variationId,
        establishmentId,
        active,
    }: ISetProductVariationActiveParamsDTO &
        ISetProductVariationActiveRequestDTO & {
            establishmentId: string;
        }): Promise<void> {
        const updated = await this.productsRepository.setVariationActive(
            variationId,
            id,
            establishmentId,
            active,
        );

        if (!updated) {
            throw new NotFoundError('Variação não encontrada');
        }
    }
}
