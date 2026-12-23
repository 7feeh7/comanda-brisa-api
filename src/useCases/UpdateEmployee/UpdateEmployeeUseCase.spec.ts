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
import { UpdateEmployeeUseCase } from './UpdateEmployeeUseCase';

const INPUT = {
    id: 'funcionario-1',
    employeeId: 'dono-1',
    establishmentId: ESTABLISHMENT_ID,
    name: 'Ana Maria',
    phone: '5511999990009',
    role: 'WAITER',
} as const;

function setup(employee = makeEmployee()) {
    const employees = mockOf<IEmployeesRepository>();
    const establishments = mockOf<IEstablishmentsRepository>();
    employees.findById.mockImplementation(findEmployeeOrOwner(employee));
    employees.findByPhone.mockResolvedValue(null);
    employees.countActiveOwners.mockResolvedValue(1);

    return {
        employees,
        establishments,
        sut: new UpdateEmployeeUseCase(
            employees,
            establishments,
            makeHashProvider(),
            makeTransactionProvider(),
        ),
    };
}

describe('UpdateEmployeeUseCase', () => {
    it('altera nome e telefone sem mexer no PIN, mesmo que um PIN seja enviado', async () => {
        const { sut, employees, establishments } = setup();

        await sut.execute({ ...INPUT, pin: '975313' });

        expect(establishments.lock).toHaveBeenCalledWith(ESTABLISHMENT_ID);
        expect(employees.update.mock.calls[0][0]).toMatchObject({
            name: 'Ana Maria',
            phone: '5511999990009',
            role: 'WAITER',
        });
        expect(employees.resetPin).not.toHaveBeenCalled();
    });

    it('recusa telefone de outro funcionário e aceita o próprio', async () => {
        const { sut, employees } = setup();
        employees.findByPhone.mockResolvedValueOnce(makeEmployee({}, 'outro'));

        await expect(sut.execute(INPUT)).rejects.toThrow(
            'Telefone já cadastrado',
        );

        employees.findByPhone.mockResolvedValueOnce(makeEmployee());
        await expect(sut.execute(INPUT)).resolves.toBeUndefined();
    });

    it('recusa mudar o perfil do último dono ativo', async () => {
        const { sut, employees } = setup(makeEmployee({ role: 'OWNER' }));

        await expect(sut.execute(INPUT)).rejects.toThrow(
            'O estabelecimento precisa ter pelo menos um dono ativo',
        );
        expect(employees.update).not.toHaveBeenCalled();
    });

    it('muda o perfil de um dono quando há outro dono ativo', async () => {
        const { sut, employees } = setup(makeEmployee({ role: 'OWNER' }));
        employees.countActiveOwners.mockResolvedValue(2);

        await sut.execute(INPUT);

        expect(employees.update.mock.calls[0][0].role).toBe('WAITER');
    });

    it('exige novo PIN de 6 dígitos para promover a dono', async () => {
        const { sut, employees } = setup();

        await expect(sut.execute({ ...INPUT, role: 'OWNER' })).rejects.toThrow(
            'Informe um novo PIN de 6 dígitos',
        );
        await expect(
            sut.execute({ ...INPUT, role: 'OWNER', pin: '1357' }),
        ).rejects.toThrow('O PIN do dono deve ter 6 dígitos');
        expect(employees.update).not.toHaveBeenCalled();
    });

    it('promove a dono gravando o novo PIN', async () => {
        const { sut, employees } = setup();

        await sut.execute({ ...INPUT, role: 'OWNER', pin: '975313' });

        expect(employees.resetPin).toHaveBeenCalledWith(
            'funcionario-1',
            ESTABLISHMENT_ID,
            'hash:975313',
        );
        expect(employees.update.mock.calls[0][0].role).toBe('OWNER');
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

            await expect(sut.execute(INPUT)).rejects.toThrow(
                'Seu perfil não tem permissão para esta ação',
            );
            expect(employees.update).not.toHaveBeenCalled();
        }
    });
});
