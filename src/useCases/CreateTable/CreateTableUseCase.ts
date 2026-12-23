import { Table } from '@/entities/Table';
import { ConflictError } from '@/errors/ConflictError';
import type { ITablesRepository } from '@/repositories/ITablesRepository';
import type { ICreateTableRequestDTO } from './CreateTableDTO';

export class CreateTableUseCase {
    constructor(private readonly tablesRepository: ITablesRepository) {}

    async execute({
        establishmentId,
        identifier,
    }: ICreateTableRequestDTO & { establishmentId: string }): Promise<void> {
        const existing = await this.tablesRepository.findByIdentifier(
            identifier,
            establishmentId,
        );

        if (existing) {
            throw new ConflictError(
                'Já existe uma mesa com essa identificação',
            );
        }

        await this.tablesRepository.save(
            new Table({ establishmentId, identifier }),
        );
    }
}
