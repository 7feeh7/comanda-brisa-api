import { Employee } from '@/entities/Employee';
import { ConflictError } from '@/errors/ConflictError';
import type { IHashProvider } from '@/providers/IHashProvider';
import type { IEmployeesRepository } from '@/repositories/IEmployeesRepository';
import { validatePin } from '@/rules/validatePin';
import { ensureActiveOwner } from '@/utils/ensureActiveOwner';
import type { ICreateEmployeeRequestDTO } from './CreateEmployeeDTO';

export class CreateEmployeeUseCase {
    constructor(
        private readonly employeesRepository: IEmployeesRepository,
        private readonly hashProvider: IHashProvider,
    ) {}

    async execute({
        employeeId,
        establishmentId,
        name,
        phone,
        pin,
        role,
    }: ICreateEmployeeRequestDTO & {
        employeeId: string;
        establishmentId: string;
    }): Promise<void> {
        await ensureActiveOwner(
            this.employeesRepository,
            employeeId,
            establishmentId,
        );
        validatePin(pin, role);

        if (await this.employeesRepository.findByPhone(phone)) {
            throw new ConflictError('Telefone já cadastrado');
        }

        const pinHash = await this.hashProvider.hash(pin);

        await this.employeesRepository.save(
            new Employee({ establishmentId, name, phone, pinHash, role }),
        );
    }
}
