import { describe, expect, it } from 'vitest';
import { ValidationError } from '@/errors/ValidationError';
import type { IEmployeesRepository } from '@/repositories/IEmployeesRepository';
import type { IEstablishmentsRepository } from '@/repositories/IEstablishmentsRepository';
import { ESTABLISHMENT_ID, makeEmployee } from '@/tests/factories';
import {
    makeHashProvider,
    makeTransactionProvider,
    mockOf,
} from '@/tests/mocks';
import { ChangeOwnPinUseCase } from './ChangeOwnPinUseCase';

const INPUT = {
    employeeId: 'funcionario-1',
    establishmentId: ESTABLISHMENT_ID,
    currentPin: '1357',
    newPin: '9753',
};

function setup() {
    const employees = mockOf<IEmployeesRepository>();
    employees.findById.mockResolvedValue(makeEmployee());

    return {
        employees,
        sut: new ChangeOwnPinUseCase(
            employees,
            mockOf<IEstablishmentsRepository>(),
            makeHashProvider(),
            makeTransactionProvider(),
        ),
    };
}

describe('ChangeOwnPinUseCase', () => {
    it('troca o PIN quando o atual está certo', async () => {
        const { sut, employees } = setup();

        await sut.execute(INPUT);

        expect(employees.resetPin).toHaveBeenCalledWith(
            'funcionario-1',
            ESTABLISHMENT_ID,
            'hash:9753',
        );
    });

    it('recusa PIN atual errado sem contar como tentativa de login', async () => {
        const { sut, employees } = setup();

        const failure = sut.execute({ ...INPUT, currentPin: '2468' });

        await expect(failure).rejects.toThrow(ValidationError);
        await expect(failure).rejects.toThrow('PIN atual incorreto');
        expect(employees.registerLoginAttempt).not.toHaveBeenCalled();
        expect(employees.resetPin).not.toHaveBeenCalled();
    });

    it('recusa novo PIN fora das regras', async () => {
        const { sut, employees } = setup();

        await expect(sut.execute({ ...INPUT, newPin: '1234' })).rejects.toThrow(
            'O PIN não pode ser uma sequência',
        );
        expect(employees.resetPin).not.toHaveBeenCalled();
    });

    it('usa o perfil e o PIN lidos depois da trava', async () => {
        const promoted = setup();
        promoted.employees.findById
            .mockResolvedValueOnce(makeEmployee())
            .mockResolvedValueOnce(makeEmployee({ role: 'OWNER' }));
        const alreadyReset = setup();
        alreadyReset.employees.findById
            .mockResolvedValueOnce(makeEmployee())
            .mockResolvedValueOnce(makeEmployee({ pinHash: 'hash:8024' }));

        await expect(promoted.sut.execute(INPUT)).rejects.toThrow(
            'O PIN do dono deve ter 6 dígitos',
        );
        await expect(alreadyReset.sut.execute(INPUT)).rejects.toThrow(
            'PIN atual incorreto',
        );
        expect(promoted.employees.resetPin).not.toHaveBeenCalled();
        expect(alreadyReset.employees.resetPin).not.toHaveBeenCalled();
    });
});
