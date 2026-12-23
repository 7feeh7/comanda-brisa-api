import { describe, expect, it } from 'vitest';
import {
    amountToCents,
    centsToAmount,
    centsToDatabaseText,
    databaseTextToCents,
    multiplyCents,
} from './money';

describe('money', () => {
    it.each([
        ['19.99', 1999],
        ['7.5', 750],
        ['12', 1200],
        ['0', 0],
        ['0.05', 5],
        ['99999999.99', 9999999999],
    ])('converte o texto do banco "%s" para %i centavos', (text, cents) => {
        expect(databaseTextToCents(text)).toBe(cents);
    });

    it.each(['', 'abc', '1.234', '-1.00'])(
        'recusa o texto do banco "%s"',
        (text) => {
            expect(() => databaseTextToCents(text)).toThrow(
                'Valor monetário inválido no banco',
            );
        },
    );

    it.each([
        [1999, '19.99'],
        [750, '7.50'],
        [1200, '12.00'],
        [5, '0.05'],
    ])('converte %i centavos para o texto do banco "%s"', (cents, text) => {
        expect(centsToDatabaseText(cents)).toBe(text);
    });

    it.each([
        [19.99, 1999],
        [1.1, 110],
        [0.29, 29],
        [12, 1200],
    ])(
        'converte o número da API %d para %i centavos e de volta',
        (amount, cents) => {
            expect(amountToCents(amount)).toBe(cents);
            expect(centsToAmount(cents)).toBe(amount);
        },
    );

    it('multiplica 19.99 por 3 sem erro de arredondamento', () => {
        const total = multiplyCents(databaseTextToCents('19.99'), 3);

        expect(centsToAmount(total)).toBe(59.97);
    });
});
