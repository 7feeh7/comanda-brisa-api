import type { Product } from '@/entities/Product';
import type { IProductResponse } from '@/schemas/product';
import { centsToAmount } from './money';

export function toProductResponse(product: Product): IProductResponse {
    return {
        id: product.id,
        categoryId: product.categoryId,
        name: product.name,
        description: product.description,
        destination: product.destination,
        imageUrl: product.imageUrl,
        available: product.available,
        active: product.active,
        variations: product.variations.map((variation) => ({
            id: variation.id,
            name: variation.name,
            price:
                variation.priceCents === null
                    ? null
                    : centsToAmount(variation.priceCents),
            active: variation.active,
        })),
    };
}
