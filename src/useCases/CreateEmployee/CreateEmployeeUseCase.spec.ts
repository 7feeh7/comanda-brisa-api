import { describe, expect, it } from 'vitest';
import type { IEmployeesRepository } from '@/repositories/IEmployeesRepository';
import { ESTABLISHMENT_ID, makeEmployee } from '@/tests/factories';
import { findEmployeeOrOwner, makeHashProvider, mockOf } from '@/tests/mocks';
import { CreateEmployeeUseCase } from './CreateEmployeeUseCase';

const INPUT = {
    employeeId: 'dono-1',
    establishmentId: ESTABLISHMENT_ID,
    name: 'Beto',
    phone: '5511999990002',
    pin: '1357',
    role: 'WAITER',
} as const;

function setup() {
    const employees = mockOf<IEmployeesRepository>();
    employees.findByPhone.mockResolvedValue(null);
    employees.findById.mockImplementation(findEmployeeOrOwner(null));

    return {
        employees,
        sut: new CreateEmployeeUseCase(employees, makeHashProvider()),
    };
}

describe('CreateEmployeeUseCase', () => {
    it('grava o funcionário com o PIN só como hash', async () => {
        const { sut, employees } = setup();

        await sut.execute(INPUT);

        const [saved] = employees.save.mock.calls[0];
        expect(saved).toMatchObject({
            establishmentId: ESTABLISHMENT_ID,
            name: 'Beto',
            phone: '5511999990002',
            role: 'WAITER',
            active: true,
            pinHash: 'hash:1357',
        });
        expect(Object.values(saved)).not.toContain('1357');
    });

    it('recusa telefone já cadastrado', async () => {
        const { sut, employees } = setup();
        employees.findByPhone.mockResolvedValue(
            makeEmployee({ establishmentId: 'outra-barraca' }),
        );

        await expect(sut.execute(INPUT)).rejects.toThrow(
            'Telefone já cadastrado',
        );
        expect(employees.save).not.toHaveBeenCalled();
    });

    it('recusa PIN fora das regras do perfil', async () => {
        const { sut, employees } = setup();

        await expect(sut.execute({ ...INPUT, role: 'OWNER' })).rejects.toThrow(
            'O PIN do dono deve ter 6 dígitos',
        );
        expect(employees.save).not.toHaveBeenCalled();
    });

    it('recusa quem deixou de ser dono ativo, mesmo com token de dono válido', async () => {
        for (const requester of [
            makeEmployee({ role: 'OWNER', active: false }),
            makeEmployee({ role: 'WAITER' }),
        ]) {
            const { sut, employees } = setup();
            employees.findById.mockResolvedValue(requester);

            await expect(sut.execute(INPUT)).rejects.toThrow(
                'Seu perfil não tem permissão para esta ação',
            );
            expect(employees.save).not.toHaveBeenCalled();
        }
    });
});
