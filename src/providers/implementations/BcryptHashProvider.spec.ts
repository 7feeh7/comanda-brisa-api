import bcrypt from 'bcrypt';
import { describe, expect, it } from 'vitest';
import { BcryptHashProvider } from './BcryptHashProvider';

describe('BcryptHashProvider', () => {
    const sut = new BcryptHashProvider();

    it('confere o texto certo e recusa o errado', async () => {
        const hash = await sut.hash('135792');

        expect(hash).not.toContain('135792');
        await expect(sut.compare('135792', hash)).resolves.toBe(true);
        await expect(sut.compare('135793', hash)).resolves.toBe(false);
    });

    it('mantém o hash fixo com o mesmo custo dos hashes gerados', async () => {
        const hash = await sut.hash('135792');

        expect(bcrypt.getRounds(sut.placeholderHash)).toBe(
            bcrypt.getRounds(hash),
        );
    });
});
