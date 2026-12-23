import { ProductVariation } from '@/entities/ProductVariation';
import { NotFoundError } from '@/errors/NotFoundError';
import type { IProductsRepository } from '@/repositories/IProductsRepository';
import { validateVariationName } from '@/rules/validateVariationName';
import { toPriceCents } from '@/utils/toPriceCents';
import type {
    ICreateProductVariationParamsDTO,
    ICreateProductVariationRequestDTO,
} from './CreateProductVariationDTO';

export class CreateProductVariationUseCase {
    constructor(private readonly productsRepository: IProductsRepository) {}

    async execute({
        id,
        establishmentId,
        name,
        price,
    }: ICreateProductVariationParamsDTO &
        ICreateProductVariationRequestDTO & {
            establishmentId: string;
        }): Promise<void> {
        const product = await this.productsRepository.findById(
            id,
            establishmentId,
        );

        if (!product) {
            throw new NotFoundError('Produto não encontrado');
        }

        validateVariationName(name, product.variations);
        await this.productsRepository.saveVariation(
            product,
            new ProductVariation({ name, priceCents: toPriceCents(price) }),
        );
    }
}
