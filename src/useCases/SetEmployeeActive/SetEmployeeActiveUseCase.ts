import { ConflictError } from '@/errors/ConflictError';
import { NotFoundError } from '@/errors/NotFoundError';
import type { ITransactionProvider } from '@/providers/ITransactionProvider';
import type { IEmployeesRepository } from '@/repositories/IEmployeesRepository';
import type { IEstablishmentsRepository } from '@/repositories/IEstablishmentsRepository';
import { ensureActiveOwner } from '@/utils/ensureActiveOwner';
import type {
    ISetEmployeeActiveParamsDTO,
    ISetEmployeeActiveRequestDTO,
} from './SetEmployeeActiveDTO';

type SetEmployeeActiveInput = ISetEmployeeActiveParamsDTO &
    ISetEmployeeActiveRequestDTO & {
        employeeId: string;
        establishmentId: string;
    };

export class SetEmployeeActiveUseCase {
    constructor(
        private readonly employeesRepository: IEmployeesRepository,
        private readonly establishmentsRepository: IEstablishmentsRepository,
        private readonly transactionProvider: ITransactionProvider,
    ) {}

    async execute(input: SetEmployeeActiveInput): Promise<void> {
        if (!input.active && input.id === input.employeeId) {
            throw new ConflictError('Você não pode desativar a si mesmo');
        }

        await this.transactionProvider.runInTransaction(() =>
            this.setActive(input),
        );
    }

    private async setActive({
        id,
        employeeId,
        establishmentId,
        active,
    }: SetEmployeeActiveInput): Promise<void> {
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

        const losesActiveOwner =
            !active && employee.active && employee.role === 'OWNER';

        if (
            losesActiveOwner &&
            (await this.employeesRepository.countActiveOwners(
                establishmentId,
            )) <= 1
        ) {
            throw new ConflictError(
                'O estabelecimento precisa ter pelo menos um dono ativo',
            );
        }

        employee.active = active;
        await this.employeesRepository.update(employee);
    }
}
