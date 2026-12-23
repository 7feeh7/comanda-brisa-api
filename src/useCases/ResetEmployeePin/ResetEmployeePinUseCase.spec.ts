import { describe, expect, it } from 'vitest';
import type { IEmployeesRepository } from '@/repositories/IEmployeesRepository';
import type { IEstablishmentsRepository } from '@/repositories/IEstablishmentsRepository';
import { ESTABLISHMENT_ID, makeEmployee } from '@/tests/factories';
import {
    findEmployeeOrOwner,
    makeHashProvider,
    makeTransactionProvider,
    mockOf,
} from '@/tests/mocks';
import { ResetEmployeePinUseCase } from './ResetEmployeePinUseCase';

const INPUT = {
    id: 'funcionario-1',
    employeeId: 'dono-1',
    establishmentId: ESTABLISHMENT_ID,
    pin: '9753',
};

function setup(employee: ReturnType<typeof makeEmployee> | null) {
    const employees = mockOf<IEmployeesRepository>();
    employees.findById.mockImplementation(findEmployeeOrOwner(employee));

    return {
        employees,
        sut: new ResetEmployeePinUseCase(
            employees,
            mockOf<IEstablishmentsRepository>(),
            makeHashProvider(),
            makeTransactionProvider(),
        ),
    };
}

describe('ResetEmployeePinUseCase', () => {
    it('grava o novo hash pelo método que também desbloqueia o login', async () => {
        const { sut, employees } = setup(makeEmployee());

        await sut.execute(INPUT);

        expect(employees.resetPin).toHaveBeenCalledWith(
            'funcionario-1',
            ESTABLISHMENT_ID,
            'hash:9753',
        );
    });

    it('aplica a regra de 6 dígitos quando o funcionário é dono', async () => {
        const { sut, employees } = setup(makeEmployee({ role: 'OWNER' }));

        await expect(sut.execute(INPUT)).rejects.toThrow(
            'O PIN do dono deve ter 6 dígitos',
        );
        expect(employees.resetPin).not.toHaveBeenCalled();
    });

    it('responde não encontrado para id de outro estabelecimento', async () => {
        await expect(setup(null).sut.execute(INPUT)).rejects.toThrow(
            'Funcionário não encontrado',
        );
    });

    it('recusa quem deixou de ser dono ativo, mesmo com token de dono válido', async () => {
        for (const requester of [
            makeEmployee({ role: 'OWNER', active: false }),
            makeEmployee({ role: 'WAITER' }),
        ]) {
            const { sut, employees } = setup(makeEmployee());
            employees.findById.mockResolvedValue(requester);

            await expect(sut.execute(INPUT)).rejects.toThrow(
                'Seu perfil não tem permissão para esta ação',
            );
            expect(employees.resetPin).not.toHaveBeenCalled();
        }
    });
});
