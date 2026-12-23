import { describe, expect, it } from 'vitest';
import type { IEmployeesRepository } from '@/repositories/IEmployeesRepository';
import type { IEstablishmentsRepository } from '@/repositories/IEstablishmentsRepository';
import { ESTABLISHMENT_ID, makeEmployee } from '@/tests/factories';
import {
    findEmployeeOrOwner,
    makeTransactionProvider,
    mockOf,
} from '@/tests/mocks';
import { SetEmployeeActiveUseCase } from './SetEmployeeActiveUseCase';

const INPUT = {
    id: 'funcionario-1',
    employeeId: 'dono-1',
    establishmentId: ESTABLISHMENT_ID,
    active: false,
};

function setup(employee = makeEmployee()) {
    const employees = mockOf<IEmployeesRepository>();
    employees.findById.mockImplementation(findEmployeeOrOwner(employee));
    employees.countActiveOwners.mockResolvedValue(1);

    return {
        employees,
        sut: new SetEmployeeActiveUseCase(
            employees,
            mockOf<IEstablishmentsRepository>(),
            makeTransactionProvider(),
        ),
    };
}

describe('SetEmployeeActiveUseCase', () => {
    it.each([true, false])('grava active = %s', async (active) => {
        const { sut, employees } = setup(makeEmployee({ active: !active }));

        await sut.execute({ ...INPUT, active });

        expect(employees.update.mock.calls[0][0].active).toBe(active);
    });

    it('recusa desativar o último dono ativo', async () => {
        const { sut, employees } = setup(makeEmployee({ role: 'OWNER' }));

        await expect(sut.execute(INPUT)).rejects.toThrow(
            'O estabelecimento precisa ter pelo menos um dono ativo',
        );
        expect(employees.update).not.toHaveBeenCalled();
    });

    it('recusa o dono desativar a si mesmo', async () => {
        const { sut, employees } = setup(makeEmployee({ role: 'OWNER' }));
        employees.countActiveOwners.mockResolvedValue(2);

        await expect(
            sut.execute({ ...INPUT, employeeId: INPUT.id }),
        ).rejects.toThrow('Você não pode desativar a si mesmo');
    });

    it('responde não encontrado para id de outro estabelecimento', async () => {
        const { sut, employees } = setup();
        employees.findById.mockImplementation(findEmployeeOrOwner(null));

        await expect(sut.execute(INPUT)).rejects.toThrow(
            'Funcionário não encontrado',
        );
    });

    it('recusa quem deixou de ser dono ativo, mesmo com token de dono válido', async () => {
        for (const requester of [
            makeEmployee({ role: 'OWNER', active: false }),
            makeEmployee({ role: 'WAITER' }),
        ]) {
            const { sut, employees } = setup();
            employees.findById.mockResolvedValue(requester);

            await expect(
                sut.execute({ ...INPUT, active: true }),
            ).rejects.toThrow('Seu perfil não tem permissão para esta ação');
            expect(employees.update).not.toHaveBeenCalled();
        }
    });
});
