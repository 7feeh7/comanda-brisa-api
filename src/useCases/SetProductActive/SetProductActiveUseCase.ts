import { NotFoundError } from '@/errors/NotFoundError';
import type { IProductsRepository } from '@/repositories/IProductsRepository';
import type {
    ISetProductActiveParamsDTO,
    ISetProductActiveRequestDTO,
} from './SetProductActiveDTO';

export class SetProductActiveUseCase {
    constructor(private readonly productsRepository: IProductsRepository) {}

    async execute({
        id,
        establishmentId,
        active,
    }: ISetProductActiveParamsDTO &
        ISetProductActiveRequestDTO & {
            establishmentId: string;
        }): Promise<void> {
        const updated = await this.productsRepository.setActive(
            id,
            establishmentId,
            active,
        );

        if (!updated) {
            throw new NotFoundError('Produto não encontrado');
        }
    }
}
