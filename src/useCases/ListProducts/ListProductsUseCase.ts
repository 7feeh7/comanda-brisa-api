import type { IProductsRepository } from '@/repositories/IProductsRepository';
import { toProductResponse } from '@/utils/toProductResponse';
import type {
    IListProductsQueryDTO,
    IListProductsResponseDTO,
} from './ListProductsDTO';

export class ListProductsUseCase {
    constructor(private readonly productsRepository: IProductsRepository) {}

    async execute({
        establishmentId,
        categoryId,
        active,
    }: IListProductsQueryDTO & {
        establishmentId: string;
    }): Promise<IListProductsResponseDTO> {
        const products = await this.productsRepository.list(establishmentId, {
            categoryId,
            active,
        });

        return products.map(toProductResponse);
    }
}
