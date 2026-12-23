import { describe, expect, it } from 'vitest';
import type { IEmployeesRepository } from '@/repositories/IEmployeesRepository';
import { ESTABLISHMENT_ID, makeEmployee } from '@/tests/factories';
import { makeHashProvider, mockOf } from '@/tests/mocks';
import { ResetOwnerPinUseCase } from './ResetOwnerPinUseCase';

const INPUT = { phone: '5511999990001', pin: '975313' };

function setup(employee: ReturnType<typeof makeEmployee> | null) {
    const employees = mockOf<IEmployeesRepository>();
    employees.findByPhone.mockResolvedValue(employee);

    return {
        employees,
        sut: new ResetOwnerPinUseCase(employees, makeHashProvider()),
    };
}

describe('ResetOwnerPinUseCase', () => {
    it('grava o novo hash do dono', async () => {
        const { sut, employees } = setup(makeEmployee({ role: 'OWNER' }));

        await sut.execute(INPUT);

        expect(employees.resetPin).toHaveBeenCalledWith(
            'funcionario-1',
            ESTABLISHMENT_ID,
            'hash:975313',
        );
    });

    it('recusa telefone desconhecido ou de quem não é dono', async () => {
        for (const employee of [null, makeEmployee()]) {
            const { sut, employees } = setup(employee);

            await expect(sut.execute(INPUT)).rejects.toThrow(
                'Nenhum dono cadastrado com esse telefone',
            );
            expect(employees.resetPin).not.toHaveBeenCalled();
        }
    });

    it('recusa PIN fora das regras do dono', async () => {
        const { sut } = setup(makeEmployee({ role: 'OWNER' }));

        await expect(sut.execute({ ...INPUT, pin: '1357' })).rejects.toThrow(
            'O PIN do dono deve ter 6 dígitos',
        );
    });
});
