import { describe, expect, it } from 'vitest';
import type { IEmployeesRepository } from '@/repositories/IEmployeesRepository';
import type { IEstablishmentsRepository } from '@/repositories/IEstablishmentsRepository';
import {
    ESTABLISHMENT_ID,
    makeEmployee,
    makeEstablishment,
} from '@/tests/factories';
import { mockOf } from '@/tests/mocks';
import { GetProfileUseCase } from './GetProfileUseCase';

const INPUT = {
    employeeId: 'funcionario-1',
    establishmentId: ESTABLISHMENT_ID,
};

describe('GetProfileUseCase', () => {
    it('devolve o funcionário e o estabelecimento, sem dados do PIN', async () => {
        const employees = mockOf<IEmployeesRepository>();
        const establishments = mockOf<IEstablishmentsRepository>();
        employees.findById.mockResolvedValue(makeEmployee());
        establishments.findById.mockResolvedValue(makeEstablishment());
        const sut = new GetProfileUseCase(employees, establishments);

        await expect(sut.execute(INPUT)).resolves.toEqual({
            id: 'funcionario-1',
            name: 'Ana',
            phone: '5511999990001',
            role: 'WAITER',
            establishment: { id: ESTABLISHMENT_ID, name: 'Barraca da Brisa' },
        });
    });

    it('responde não encontrado quando o funcionário não é do estabelecimento', async () => {
        const employees = mockOf<IEmployeesRepository>();
        const establishments = mockOf<IEstablishmentsRepository>();
        employees.findById.mockResolvedValue(null);
        establishments.findById.mockResolvedValue(makeEstablishment());
        const sut = new GetProfileUseCase(employees, establishments);

        await expect(sut.execute(INPUT)).rejects.toThrow(
            'Funcionário não encontrado',
        );
    });
});
