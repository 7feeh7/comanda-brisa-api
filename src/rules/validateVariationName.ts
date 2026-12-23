import type { ProductVariation } from '@/entities/ProductVariation';
import { ConflictError } from '@/errors/ConflictError';

export function validateVariationName(
    name: string,
    otherVariations: Pick<ProductVariation, 'name'>[],
): void {
    const isRepeated = otherVariations.some(
        (variation) => variation.name.toLowerCase() === name.toLowerCase(),
    );

    if (isRepeated) {
        throw new ConflictError(
            `Já existe uma variação com o nome "${name}" no produto`,
        );
    }
}
