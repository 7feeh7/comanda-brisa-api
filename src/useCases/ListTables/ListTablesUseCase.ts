import type { EmployeeRole } from '@/entities/Employee';
import type { ITablesRepository } from '@/repositories/ITablesRepository';
import type {
    IListTablesQueryDTO,
    IListTablesResponseDTO,
} from './ListTablesDTO';

const naturalOrder = new Intl.Collator('pt-BR', { numeric: true });

export class ListTablesUseCase {
    constructor(private readonly tablesRepository: ITablesRepository) {}

    async execute({
        establishmentId,
        role,
        includeInactive = false,
    }: IListTablesQueryDTO & {
        establishmentId: string;
        role: EmployeeRole;
    }): Promise<IListTablesResponseDTO> {
        const items = await this.tablesRepository.list(establishmentId, {
            includeInactive: includeInactive && role === 'OWNER',
        });

        return items
            .map(({ table, openBillId }) => ({
                id: table.id,
                identifier: table.identifier,
                active: table.active,
                openBillId,
            }))
            .sort((a, b) => naturalOrder.compare(a.identifier, b.identifier));
    }
}
