import { describe, expect, it } from 'vitest';
import { cancelOrderItemBodySchema } from './CancelOrderItemSchema';

describe('cancelOrderItemBodySchema', () => {
    it.each([
        {},
        { reason: '' },
        { reason: '  a  ' },
        { reason: 'x'.repeat(201) },
    ])('recusa motivo ausente ou fora de 3 a 200 caracteres: %j', (body) => {
        expect(cancelOrderItemBodySchema.safeParse(body).success).toBe(false);
    });

    it('aceita e apara o motivo', () => {
        expect(cancelOrderItemBodySchema.parse({ reason: ' fim ' })).toEqual({
            reason: 'fim',
        });
    });
});
