import { afterEach, describe, expect, it, vi } from 'vitest';
import { JwtTokenProvider } from '@/providers/implementations/JwtTokenProvider';
import type { IEmployeesRepository } from '@/repositories/IEmployeesRepository';
import type { IEstablishmentsRepository } from '@/repositories/IEstablishmentsRepository';
import {
    ESTABLISHMENT_ID,
    makeEmployee,
    makeEstablishment,
} from '@/tests/factories';
import { mockOf } from '@/tests/mocks';
import { RefreshTokenUseCase } from './RefreshTokenUseCase';

const PAYLOAD = {
    employeeId: 'funcionario-1',
    establishmentId: ESTABLISHMENT_ID,
    role: 'WAITER',
} as const;
const INVALID = 'Sessão inválida ou vencida';

function setup() {
    const employees = mockOf<IEmployeesRepository>();
    const establishments = mockOf<IEstablishmentsRepository>();
    const tokens = new JwtTokenProvider({
        secret: 'segredo-de-teste-com-32-caracteres',
        accessTokenExpiresInSeconds: 900,
        refreshTokenExpiresInSeconds: 3600,
    });
    employees.findById.mockResolvedValue(makeEmployee());
    establishments.findById.mockResolvedValue(makeEstablishment());

    return {
        employees,
        establishments,
        tokens,
        refresh: { refresh_token: tokens.generateRefreshToken(PAYLOAD) },
        sut: new RefreshTokenUseCase(employees, establishments, tokens),
    };
}

describe('RefreshTokenUseCase', () => {
    afterEach(() => {
        vi.useRealTimers();
    });

    it('emite uma sessão nova com o perfil que está no banco', async () => {
        const { sut, employees, tokens, refresh } = setup();
        employees.findById.mockResolvedValue(makeEmployee({ role: 'KITCHEN' }));

        const session = await sut.execute(refresh);

        expect(session.user.role).toBe('KITCHEN');
        expect(tokens.verifyAccessToken(session.access_token)?.role).toBe(
            'KITCHEN',
        );
        expect(tokens.verifyRefreshToken(session.refresh_token)).not.toBeNull();
    });

    it('recusa token de acesso no lugar do de renovação', async () => {
        const { sut, tokens } = setup();

        await expect(
            sut.execute({ refresh_token: tokens.generateAccessToken(PAYLOAD) }),
        ).rejects.toThrow(INVALID);
    });

    it('recusa token vencido', async () => {
        vi.useFakeTimers();
        const { sut, refresh } = setup();
        vi.advanceTimersByTime(3601 * 1000);

        await expect(sut.execute(refresh)).rejects.toThrow(INVALID);
    });

    it('recusa funcionário desativado e estabelecimento desativado', async () => {
        const first = setup();
        first.employees.findById.mockResolvedValue(
            makeEmployee({ active: false }),
        );
        const second = setup();
        second.establishments.findById.mockResolvedValue(
            makeEstablishment({ active: false }),
        );

        await expect(first.sut.execute(first.refresh)).rejects.toThrow(INVALID);
        await expect(second.sut.execute(second.refresh)).rejects.toThrow(
            INVALID,
        );
    });

    it('renova normalmente enquanto o login do funcionário está bloqueado', async () => {
        const { sut, employees, refresh } = setup();
        employees.findById.mockResolvedValue(
            makeEmployee({ lockedUntil: new Date(Date.now() + 60_000) }),
        );

        await expect(sut.execute(refresh)).resolves.toBeDefined();
    });
});
