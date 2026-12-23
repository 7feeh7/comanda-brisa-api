import { NotFoundError } from '@/errors/NotFoundError';
import type { IProductsRepository } from '@/repositories/IProductsRepository';
import { toProductResponse } from '@/utils/toProductResponse';
import type {
    IGetProductParamsDTO,
    IGetProductResponseDTO,
} from './GetProductDTO';

export class GetProductUseCase {
    constructor(private readonly productsRepository: IProductsRepository) {}

    async execute({
        id,
        establishmentId,
    }: IGetProductParamsDTO & {
        establishmentId: string;
    }): Promise<IGetProductResponseDTO> {
        const product = await this.productsRepository.findById(
            id,
            establishmentId,
        );

        if (!product) {
            throw new NotFoundError('Produto não encontrado');
        }

        return toProductResponse(product);
    }
}
