import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ITokenProvider } from '@/providers/ITokenProvider';
import type { IEmployeesRepository } from '@/repositories/IEmployeesRepository';
import type { IEstablishmentsRepository } from '@/repositories/IEstablishmentsRepository';
import {
    ESTABLISHMENT_ID,
    makeEmployee,
    makeEstablishment,
} from '@/tests/factories';
import { makeHashProvider, mockOf } from '@/tests/mocks';
import { AuthenticateEmployeeUseCase } from './AuthenticateEmployeeUseCase';

const NOW = new Date('2026-12-23T15:00:00Z');
const CREDENTIALS = { phone: '5511999990001', pin: '1357' };
const INVALID = 'Telefone ou PIN inválidos';

function setup() {
    const employees = mockOf<IEmployeesRepository>();
    const establishments = mockOf<IEstablishmentsRepository>();
    const hash = makeHashProvider();
    const tokens = {
        ...mockOf<ITokenProvider>(),
        accessTokenExpiresInSeconds: 900,
        generateAccessToken: vi.fn(() => 'acesso'),
        generateRefreshToken: vi.fn(() => 'renovacao'),
        verifyAccessToken: vi.fn(),
        verifyRefreshToken: vi.fn(),
    };
    employees.findByPhone.mockResolvedValue(makeEmployee());
    employees.registerLoginAttempt.mockResolvedValue(1);
    establishments.findById.mockResolvedValue(makeEstablishment());

    return {
        employees,
        establishments,
        hash,
        tokens,
        sut: new AuthenticateEmployeeUseCase(
            employees,
            establishments,
            hash,
            tokens,
            { maxAttempts: 5, lockMinutes: 15 },
        ),
    };
}

describe('AuthenticateEmployeeUseCase', () => {
    beforeEach(() => {
        vi.useFakeTimers({ now: NOW });
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('devolve os dois tokens e zera o contador quando o PIN está certo', async () => {
        const { sut, employees, tokens } = setup();

        await expect(sut.execute(CREDENTIALS)).resolves.toEqual({
            access_token: 'acesso',
            refresh_token: 'renovacao',
            expires_in: 900,
            user: {
                id: 'funcionario-1',
                name: 'Ana',
                role: 'WAITER',
                establishmentId: ESTABLISHMENT_ID,
            },
        });
        expect(tokens.generateAccessToken).toHaveBeenCalledWith({
            employeeId: 'funcionario-1',
            establishmentId: ESTABLISHMENT_ID,
            role: 'WAITER',
        });
        expect(employees.clearLoginAttempts).toHaveBeenCalledWith(
            'funcionario-1',
            ESTABLISHMENT_ID,
        );
    });

    it('compara o PIN com o hash fixo quando o telefone não existe', async () => {
        const { sut, employees, hash } = setup();
        employees.findByPhone.mockResolvedValue(null);

        await expect(sut.execute(CREDENTIALS)).rejects.toThrow(INVALID);
        expect(hash.compare).toHaveBeenCalledWith('1357', 'hash-fixo');
    });

    it('recusa PIN errado sem bloquear antes do limite', async () => {
        const { sut, employees } = setup();
        employees.registerLoginAttempt.mockResolvedValue(4);

        await expect(
            sut.execute({ ...CREDENTIALS, pin: '9753' }),
        ).rejects.toThrow(INVALID);
        expect(employees.lockLogin).not.toHaveBeenCalled();
        expect(employees.clearLoginAttempts).not.toHaveBeenCalled();
    });

    it('recusa funcionário inativo e estabelecimento inativo com a mesma mensagem', async () => {
        const inactiveEmployee = setup();
        inactiveEmployee.employees.findByPhone.mockResolvedValue(
            makeEmployee({ active: false }),
        );
        const inactiveEstablishment = setup();
        inactiveEstablishment.establishments.findById.mockResolvedValue(
            makeEstablishment({ active: false }),
        );

        await expect(inactiveEmployee.sut.execute(CREDENTIALS)).rejects.toThrow(
            INVALID,
        );
        await expect(
            inactiveEstablishment.sut.execute(CREDENTIALS),
        ).rejects.toThrow(INVALID);
    });

    it('bloqueia por 15 minutos ao errar o PIN na quinta tentativa', async () => {
        const { sut, employees } = setup();
        employees.registerLoginAttempt.mockResolvedValue(5);

        await expect(
            sut.execute({ ...CREDENTIALS, pin: '9753' }),
        ).rejects.toThrow(INVALID);
        expect(employees.lockLogin).toHaveBeenCalledWith(
            'funcionario-1',
            ESTABLISHMENT_ID,
            new Date('2026-12-23T15:15:00Z'),
        );
    });

    it('aceita o PIN certo na quinta tentativa', async () => {
        const { sut, employees } = setup();
        employees.registerLoginAttempt.mockResolvedValue(5);

        await expect(sut.execute(CREDENTIALS)).resolves.toBeDefined();
        expect(employees.lockLogin).not.toHaveBeenCalled();
    });

    it('não compara o PIN durante o bloqueio, mesmo que esteja certo', async () => {
        const { sut, employees, hash } = setup();
        employees.registerLoginAttempt.mockResolvedValue(null);

        await expect(sut.execute(CREDENTIALS)).rejects.toThrow(INVALID);
        expect(hash.compare).not.toHaveBeenCalledWith('1357', 'hash:1357');
        expect(hash.compare).toHaveBeenCalledWith('1357', 'hash-fixo');
        expect(employees.lockLogin).not.toHaveBeenCalled();
    });

    it('bloqueia sem comparar o PIN quando tentativas em paralelo passam do limite', async () => {
        const { sut, employees, hash } = setup();
        employees.registerLoginAttempt.mockResolvedValue(6);

        await expect(sut.execute(CREDENTIALS)).rejects.toThrow(INVALID);
        expect(hash.compare).not.toHaveBeenCalledWith('1357', 'hash:1357');
        expect(hash.compare).toHaveBeenCalledWith('1357', 'hash-fixo');
        expect(employees.lockLogin).toHaveBeenCalledTimes(1);
    });
});
