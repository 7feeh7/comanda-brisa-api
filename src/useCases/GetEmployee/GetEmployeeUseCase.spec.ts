import { describe, expect, it } from 'vitest';
import type { IEmployeesRepository } from '@/repositories/IEmployeesRepository';
import { ESTABLISHMENT_ID, makeEmployee } from '@/tests/factories';
import { mockOf } from '@/tests/mocks';
import { GetEmployeeUseCase } from './GetEmployeeUseCase';

const INPUT = { id: 'funcionario-1', establishmentId: ESTABLISHMENT_ID };

describe('GetEmployeeUseCase', () => {
    it('devolve o funcionário sem hash, contador nem data de bloqueio', async () => {
        const employees = mockOf<IEmployeesRepository>();
        employees.findById.mockResolvedValue(makeEmployee());

        const result = await new GetEmployeeUseCase(employees).execute(INPUT);

        expect(Object.keys(result).sort()).toEqual([
            'active',
            'id',
            'locked',
            'name',
            'phone',
            'role',
        ]);
    });

    it('responde não encontrado para id de outro estabelecimento', async () => {
        const employees = mockOf<IEmployeesRepository>();
        employees.findById.mockResolvedValue(null);

        await expect(
            new GetEmployeeUseCase(employees).execute(INPUT),
        ).rejects.toThrow('Funcionário não encontrado');
        expect(employees.findById).toHaveBeenCalledWith(
            'funcionario-1',
            ESTABLISHMENT_ID,
        );
    });
});
