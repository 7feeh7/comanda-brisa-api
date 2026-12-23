import jwt from 'jsonwebtoken';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { JwtTokenProvider } from './JwtTokenProvider';

const SECRET = 'segredo-de-teste-com-32-caracteres';
const PAYLOAD = {
    employeeId: 'funcionario-1',
    establishmentId: 'barraca-1',
    role: 'WAITER',
} as const;

describe('JwtTokenProvider', () => {
    const sut = new JwtTokenProvider({
        secret: SECRET,
        accessTokenExpiresInSeconds: 900,
        refreshTokenExpiresInSeconds: 3600,
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('devolve funcionário, estabelecimento e perfil do token de acesso', () => {
        const token = sut.generateAccessToken(PAYLOAD);

        expect(sut.verifyAccessToken(token)).toEqual(PAYLOAD);
        expect(jwt.decode(token)).toMatchObject({
            sub: 'funcionario-1',
            establishmentId: 'barraca-1',
            role: 'WAITER',
        });
    });

    it('não aceita um tipo de token no lugar do outro', () => {
        expect(
            sut.verifyAccessToken(sut.generateRefreshToken(PAYLOAD)),
        ).toBeNull();
        expect(
            sut.verifyRefreshToken(sut.generateAccessToken(PAYLOAD)),
        ).toBeNull();
        expect(
            sut.verifyRefreshToken(sut.generateRefreshToken(PAYLOAD)),
        ).toEqual({
            employeeId: 'funcionario-1',
            establishmentId: 'barraca-1',
        });
    });

    it('recusa token vencido', () => {
        vi.useFakeTimers();
        const access = sut.generateAccessToken(PAYLOAD);
        const refresh = sut.generateRefreshToken(PAYLOAD);

        vi.advanceTimersByTime(901 * 1000);
        expect(sut.verifyAccessToken(access)).toBeNull();
        expect(sut.verifyRefreshToken(refresh)).not.toBeNull();

        vi.advanceTimersByTime(3600 * 1000);
        expect(sut.verifyRefreshToken(refresh)).toBeNull();
    });

    it('recusa token malformado, de outro segredo ou sem assinatura', () => {
        const claims = { type: 'access', role: 'OWNER', sub: 'x' };

        expect(sut.verifyAccessToken('abc')).toBeNull();
        expect(
            sut.verifyAccessToken(jwt.sign(claims, 'outro-segredo')),
        ).toBeNull();
        expect(
            sut.verifyAccessToken(jwt.sign(claims, '', { algorithm: 'none' })),
        ).toBeNull();
    });
});
