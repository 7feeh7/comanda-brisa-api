import { NotFoundError } from '@/errors/NotFoundError';
import type { IHashProvider } from '@/providers/IHashProvider';
import type { ITransactionProvider } from '@/providers/ITransactionProvider';
import type { IEmployeesRepository } from '@/repositories/IEmployeesRepository';
import type { IEstablishmentsRepository } from '@/repositories/IEstablishmentsRepository';
import { validatePin } from '@/rules/validatePin';
import { ensureActiveOwner } from '@/utils/ensureActiveOwner';
import type {
    IResetEmployeePinParamsDTO,
    IResetEmployeePinRequestDTO,
} from './ResetEmployeePinDTO';

export class ResetEmployeePinUseCase {
    constructor(
        private readonly employeesRepository: IEmployeesRepository,
        private readonly establishmentsRepository: IEstablishmentsRepository,
        private readonly hashProvider: IHashProvider,
        private readonly transactionProvider: ITransactionProvider,
    ) {}

    async execute({
        id,
        employeeId,
        establishmentId,
        pin,
    }: IResetEmployeePinParamsDTO &
        IResetEmployeePinRequestDTO & {
            employeeId: string;
            establishmentId: string;
        }): Promise<void> {
        const pinHash = await this.hashProvider.hash(pin);

        await this.transactionProvider.runInTransaction(async () => {
            // Impede que uma mudança de perfil simultânea deixe um dono com PIN de garçom.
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

            validatePin(pin, employee.role);
            await this.employeesRepository.resetPin(
                id,
                establishmentId,
                pinHash,
            );
        });
    }
}
