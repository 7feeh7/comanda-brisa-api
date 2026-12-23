import { describe, expect, it } from 'vitest';
import type { IEmployeesRepository } from '@/repositories/IEmployeesRepository';
import { ESTABLISHMENT_ID, makeEmployee } from '@/tests/factories';
import { mockOf } from '@/tests/mocks';
import { ListEmployeesUseCase } from './ListEmployeesUseCase';

describe('ListEmployeesUseCase', () => {
    it('repassa os filtros e devolve só os campos públicos, na ordem do repositório', async () => {
        const employees = mockOf<IEmployeesRepository>();
        employees.list.mockResolvedValue([
            makeEmployee({ lockedUntil: new Date(Date.now() + 60_000) }, 'a'),
            makeEmployee({ lockedUntil: new Date(Date.now() - 60_000) }, 'b'),
        ]);
        const sut = new ListEmployeesUseCase(employees);

        const result = await sut.execute({
            establishmentId: ESTABLISHMENT_ID,
            active: true,
            role: 'WAITER',
        });

        expect(employees.list).toHaveBeenCalledWith(ESTABLISHMENT_ID, {
            active: true,
            role: 'WAITER',
        });
        const common = {
            name: 'Ana',
            phone: '5511999990001',
            role: 'WAITER',
            active: true,
        };
        expect(result).toEqual([
            { id: 'a', ...common, locked: true },
            { id: 'b', ...common, locked: false },
        ]);
    });
});
