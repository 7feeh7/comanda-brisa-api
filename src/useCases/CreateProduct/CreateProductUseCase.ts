import { Product } from '@/entities/Product';
import { ProductVariation } from '@/entities/ProductVariation';
import { NotFoundError } from '@/errors/NotFoundError';
import { ValidationError } from '@/errors/ValidationError';
import type { ITransactionProvider } from '@/providers/ITransactionProvider';
import type { ICategoriesRepository } from '@/repositories/ICategoriesRepository';
import type { IProductsRepository } from '@/repositories/IProductsRepository';
import { validateVariationName } from '@/rules/validateVariationName';
import { toPriceCents } from '@/utils/toPriceCents';
import type { ICreateProductRequestDTO } from './CreateProductDTO';

function toVariations(
    variations: ICreateProductRequestDTO['variations'],
): ProductVariation[] {
    return variations.map(({ name, price }, index) => {
        validateVariationName(name, variations.slice(0, index));

        return new ProductVariation({ name, priceCents: toPriceCents(price) });
    });
}

export class CreateProductUseCase {
    constructor(
        private readonly productsRepository: IProductsRepository,
        private readonly categoriesRepository: ICategoriesRepository,
        private readonly transactionProvider: ITransactionProvider,
    ) {}

    async execute({
        establishmentId,
        categoryId,
        name,
        description,
        destination,
        imageUrl,
        variations,
    }: ICreateProductRequestDTO & { establishmentId: string }): Promise<void> {
        if (variations.length === 0) {
            throw new ValidationError(
                'O produto deve ter pelo menos uma variação',
            );
        }

        const category = await this.categoriesRepository.findById(
            categoryId,
            establishmentId,
        );

        if (!category?.active) {
            throw new NotFoundError('Categoria não encontrada');
        }

        const product = new Product({
            establishmentId,
            categoryId,
            name,
            description: description ?? null,
            destination,
            imageUrl: imageUrl ?? null,
            variations: toVariations(variations),
        });

        await this.transactionProvider.runInTransaction(() =>
            this.productsRepository.save(product),
        );
    }
}
