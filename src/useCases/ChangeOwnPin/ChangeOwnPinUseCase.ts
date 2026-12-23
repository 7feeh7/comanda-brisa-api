import type { Employee } from '@/entities/Employee';
import { NotFoundError } from '@/errors/NotFoundError';
import { ValidationError } from '@/errors/ValidationError';
import type { IHashProvider } from '@/providers/IHashProvider';
import type { ITransactionProvider } from '@/providers/ITransactionProvider';
import type { IEmployeesRepository } from '@/repositories/IEmployeesRepository';
import type { IEstablishmentsRepository } from '@/repositories/IEstablishmentsRepository';
import { validatePin } from '@/rules/validatePin';
import type { IChangeOwnPinRequestDTO } from './ChangeOwnPinDTO';

export class ChangeOwnPinUseCase {
    constructor(
        private readonly employeesRepository: IEmployeesRepository,
        private readonly establishmentsRepository: IEstablishmentsRepository,
        private readonly hashProvider: IHashProvider,
        private readonly transactionProvider: ITransactionProvider,
    ) {}

    async execute({
        employeeId,
        establishmentId,
        currentPin,
        newPin,
    }: IChangeOwnPinRequestDTO & {
        employeeId: string;
        establishmentId: string;
    }): Promise<void> {
        const employee = await this.findEmployee(employeeId, establishmentId);

        if (!(await this.hashProvider.compare(currentPin, employee.pinHash))) {
            throw new ValidationError('PIN atual incorreto');
        }

        const newPinHash = await this.hashProvider.hash(newPin);

        await this.transactionProvider.runInTransaction(async () => {
            // Impede que uma mudança de perfil simultânea deixe um dono com PIN de garçom.
            await this.establishmentsRepository.lock(establishmentId);

            const current = await this.findEmployee(
                employeeId,
                establishmentId,
            );

            if (current.pinHash !== employee.pinHash) {
                throw new ValidationError('PIN atual incorreto');
            }

            validatePin(newPin, current.role);
            await this.employeesRepository.resetPin(
                employeeId,
                establishmentId,
                newPinHash,
            );
        });
    }

    private async findEmployee(
        id: string,
        establishmentId: string,
    ): Promise<Employee> {
        const employee = await this.employeesRepository.findById(
            id,
            establishmentId,
        );

        if (!employee) {
            throw new NotFoundError('Funcionário não encontrado');
        }

        return employee;
    }
}
