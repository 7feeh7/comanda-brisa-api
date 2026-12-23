import type { Product } from '@/entities/Product';
import type { ICategoriesRepository } from '@/repositories/ICategoriesRepository';
import type { IProductsRepository } from '@/repositories/IProductsRepository';
import { centsToAmount } from '@/utils/money';
import type { IGetMenuResponseDTO } from './GetMenuDTO';

type MenuProduct = IGetMenuResponseDTO[number]['products'][number];

const alphabeticalOrder = new Intl.Collator('pt-BR', { numeric: true });

function toMenuProduct(product: Product): MenuProduct {
    return {
        id: product.id,
        name: product.name,
        description: product.description,
        destination: product.destination,
        imageUrl: product.imageUrl,
        available: product.available,
        variations: product.variations.flatMap(
            ({ id, name, active, priceCents }) =>
                active && priceCents !== null
                    ? [{ id, name, price: centsToAmount(priceCents) }]
                    : [],
        ),
    };
}

export class GetMenuUseCase {
    constructor(
        private readonly categoriesRepository: ICategoriesRepository,
        private readonly productsRepository: IProductsRepository,
    ) {}

    async execute({
        establishmentId,
    }: {
        establishmentId: string;
    }): Promise<IGetMenuResponseDTO> {
        const [categories, products] = await Promise.all([
            this.categoriesRepository.list(establishmentId, { active: true }),
            this.productsRepository.list(establishmentId, { active: true }),
        ]);

        return categories
            .map((category) => ({
                id: category.id,
                name: category.name,
                products: products
                    .filter((product) => product.categoryId === category.id)
                    .map(toMenuProduct)
                    .filter((product) => product.variations.length > 0)
                    .sort((a, b) => alphabeticalOrder.compare(a.name, b.name)),
            }))
            .filter((category) => category.products.length > 0);
    }
}
