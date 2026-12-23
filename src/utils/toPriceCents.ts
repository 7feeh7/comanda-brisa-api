import { ValidationError } from '@/errors/ValidationError';
import { amountToCents } from './money';

export function toPriceCents(price: number | null | undefined): number | null {
    if (price === null || price === undefined) {
        return null;
    }

    const cents = amountToCents(price);

    if (cents <= 0) {
        throw new ValidationError('O preço deve ser maior que zero');
    }

    return cents;
}
