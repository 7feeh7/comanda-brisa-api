import type { Employee, EmployeeRole } from '@/entities/Employee';
import { ConflictError } from '@/errors/ConflictError';
import { NotFoundError } from '@/errors/NotFoundError';
import { ValidationError } from '@/errors/ValidationError';
import type { IHashProvider } from '@/providers/IHashProvider';
import type { ITransactionProvider } from '@/providers/ITransactionProvider';
import type { IEmployeesRepository } from '@/repositories/IEmployeesRepository';
import type { IEstablishmentsRepository } from '@/repositories/IEstablishmentsRepository';
import { validatePin } from '@/rules/validatePin';
import { ensureActiveOwner } from '@/utils/ensureActiveOwner';
import type {
    IUpdateEmployeeParamsDTO,
    IUpdateEmployeeRequestDTO,
} from './UpdateEmployeeDTO';

type UpdateEmployeeInput = IUpdateEmployeeParamsDTO &
    IUpdateEmployeeRequestDTO & { employeeId: string; establishmentId: string };

export class UpdateEmployeeUseCase {
    constructor(
        private readonly employeesRepository: IEmployeesRepository,
        private readonly establishmentsRepository: IEstablishmentsRepository,
        private readonly hashProvider: IHashProvider,
        private readonly transactionProvider: ITransactionProvider,
    ) {}

    async execute(input: UpdateEmployeeInput): Promise<void> {
        await this.transactionProvider.runInTransaction(() =>
            this.update(input),
        );
    }

    private async update({
        id,
        employeeId,
        establishmentId,
        name,
        phone,
        role,
        pin,
    }: UpdateEmployeeInput): Promise<void> {
        // Serializa as mudanças de dono: duas ao mesmo tempo poderiam deixar o estabelecimento sem nenhum.
        await this.establishmentsRepository.lock(establishmentId);
        await ensureActiveOwner(
            this.employeesRepository,
            employeeId,
            establishmentId,
        );

        const employee = await this.employeesRepository.findById(
            id,
            establishmentId,
        );

        if (!employee) {
            throw new NotFoundError('Funcionário não encontrado');
        }

        await this.ensurePhoneIsFree(employee, phone);
        await this.ensureOwnerRemains(employee, role);

        if (role === 'OWNER' && employee.role !== 'OWNER') {
            await this.setOwnerPin(employee, pin);
        }

        employee.name = name;
        employee.phone = phone;
        employee.role = role;
        await this.employeesRepository.update(employee);
    }

    private async ensurePhoneIsFree(
        employee: Employee,
        phone: string,
    ): Promise<void> {
        const phoneHolder = await this.employeesRepository.findByPhone(phone);

        if (phoneHolder && phoneHolder.id !== employee.id) {
            throw new ConflictError('Telefone já cadastrado');
        }
    }

    private async ensureOwnerRemains(
        employee: Employee,
        newRole: EmployeeRole,
    ): Promise<void> {
        const losesActiveOwner =
            employee.active && employee.role === 'OWNER' && newRole !== 'OWNER';

        if (!losesActiveOwner) {
            return;
        }

        const activeOwners = await this.employeesRepository.countActiveOwners(
            employee.establishmentId,
        );

        if (activeOwners <= 1) {
            throw new ConflictError(
                'O estabelecimento precisa ter pelo menos um dono ativo',
            );
        }
    }

    private async setOwnerPin(employee: Employee, pin?: string): Promise<void> {
        if (!pin) {
            throw new ValidationError(
                'Informe um novo PIN de 6 dígitos para mudar o perfil para dono',
            );
        }

        validatePin(pin, 'OWNER');
        await this.employeesRepository.resetPin(
            employee.id,
            employee.establishmentId,
            await this.hashProvider.hash(pin),
        );
    }
}
