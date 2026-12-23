import { NotFoundError } from '@/errors/NotFoundError';
import type { IProductsRepository } from '@/repositories/IProductsRepository';
import { validateVariationName } from '@/rules/validateVariationName';
import { toPriceCents } from '@/utils/toPriceCents';
import type {
    IUpdateProductVariationParamsDTO,
    IUpdateProductVariationRequestDTO,
} from './UpdateProductVariationDTO';

export class UpdateProductVariationUseCase {
    constructor(private readonly productsRepository: IProductsRepository) {}

    async execute({
        id,
        variationId,
        establishmentId,
        name,
        price,
    }: IUpdateProductVariationParamsDTO &
        IUpdateProductVariationRequestDTO & {
            establishmentId: string;
        }): Promise<void> {
        const product = await this.productsRepository.findById(
            id,
            establishmentId,
        );
        const variation = product?.variations.find(
            (candidate) => candidate.id === variationId,
        );

        if (!product || !variation) {
            throw new NotFoundError('Variação não encontrada');
        }

        validateVariationName(
            name,
            product.variations.filter((other) => other !== variation),
        );
        variation.name = name;
        variation.priceCents = toPriceCents(price);
        await this.productsRepository.updateVariation(product, variation);
    }
}
