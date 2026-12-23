import { ConflictError } from '@/errors/ConflictError';
import { NotFoundError } from '@/errors/NotFoundError';
import type { ITablesRepository } from '@/repositories/ITablesRepository';
import type {
    IUpdateTableParamsDTO,
    IUpdateTableRequestDTO,
} from './UpdateTableDTO';

export class UpdateTableUseCase {
    constructor(private readonly tablesRepository: ITablesRepository) {}

    async execute({
        id,
        establishmentId,
        identifier,
    }: IUpdateTableParamsDTO &
        IUpdateTableRequestDTO & { establishmentId: string }): Promise<void> {
        const table = await this.tablesRepository.findById(id, establishmentId);

        if (!table) {
            throw new NotFoundError('Mesa não encontrada');
        }

        const existing = await this.tablesRepository.findByIdentifier(
            identifier,
            establishmentId,
        );

        if (existing && existing.id !== id) {
            throw new ConflictError(
                'Já existe uma mesa com essa identificação',
            );
        }

        table.identifier = identifier;
        await this.tablesRepository.updateIdentifier(table);
    }
}
