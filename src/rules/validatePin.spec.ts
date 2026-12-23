import { describe, expect, it } from 'vitest';
import { ValidationError } from '@/errors/ValidationError';
import { validatePin } from './validatePin';

describe('validatePin', () => {
    it.each(['1357', '13579', '135792', '1123', '8901'])(
        'aceita o PIN %s para garçom',
        (pin) => {
            expect(() => validatePin(pin, 'WAITER')).not.toThrow();
        },
    );

    it.each(['', '123', '1357924', '12a4', ' 1357', '1357\n'])(
        'recusa PIN fora do formato de 4 a 6 dígitos: "%s"',
        (pin) => {
            expect(() => validatePin(pin, 'WAITER')).toThrow(
                'O PIN deve ter de 4 a 6 dígitos',
            );
        },
    );

    it('exige 6 dígitos do dono', () => {
        expect(() => validatePin('13579', 'OWNER')).toThrow(
            'O PIN do dono deve ter 6 dígitos',
        );
        expect(() => validatePin('135792', 'OWNER')).not.toThrow();
    });

    it.each(['0000', '11111', '999999'])(
        'recusa dígitos repetidos: %s',
        (pin) => {
            expect(() => validatePin(pin, 'KITCHEN')).toThrow(
                'O PIN não pode ter todos os dígitos iguais',
            );
        },
    );

    it.each(['1234', '0123', '4321', '123456', '987654'])(
        'recusa sequência crescente ou decrescente: %s',
        (pin) => {
            expect(() => validatePin(pin, 'WAITER')).toThrow(ValidationError);
            expect(() => validatePin(pin, 'WAITER')).toThrow(
                'O PIN não pode ser uma sequência',
            );
        },
    );
});
