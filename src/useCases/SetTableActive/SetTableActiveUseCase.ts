import { ConflictError } from '@/errors/ConflictError';
import { NotFoundError } from '@/errors/NotFoundError';
import type { ITransactionProvider } from '@/providers/ITransactionProvider';
import type { IBillsRepository } from '@/repositories/IBillsRepository';
import type { ITablesRepository } from '@/repositories/ITablesRepository';
import type {
    ISetTableActiveParamsDTO,
    ISetTableActiveRequestDTO,
} from './SetTableActiveDTO';

type SetTableActiveInput = ISetTableActiveParamsDTO &
    ISetTableActiveRequestDTO & { establishmentId: string };

export class SetTableActiveUseCase {
    constructor(
        private readonly tablesRepository: ITablesRepository,
        private readonly billsRepository: IBillsRepository,
        private readonly transactionProvider: ITransactionProvider,
    ) {}

    async execute(input: SetTableActiveInput): Promise<void> {
        await this.transactionProvider.runInTransaction(() =>
            this.setActive(input),
        );
    }

    private async setActive({
        id,
        establishmentId,
        active,
    }: SetTableActiveInput): Promise<void> {
        const table = await this.tablesRepository.findByIdForUpdate(
            id,
            establishmentId,
        );

        if (!table) {
            throw new NotFoundError('Mesa não encontrada');
        }

        if (
            !active &&
            (await this.billsRepository.findOpenByTableForUpdate(
                id,
                establishmentId,
            ))
        ) {
            throw new ConflictError(
                'Mesa com comanda aberta não pode ser desativada',
            );
        }

        await this.tablesRepository.setActive(id, establishmentId, active);
    }
}
