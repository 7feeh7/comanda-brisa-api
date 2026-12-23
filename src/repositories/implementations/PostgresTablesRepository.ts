import { Table } from '@/entities/Table';
import type { ITableListItem, ITablesRepository } from '../ITablesRepository';
import { PostgresRepository } from './PostgresRepository';
import { rejectDuplicate } from './rejectDuplicate';

interface ITableRow {
    id: string;
    establishment_id: string;
    identifier: string;
    active: boolean;
}

const DUPLICATE_IDENTIFIER = 'Já existe uma mesa com essa identificação';

function toTable(row: ITableRow): Table {
    return new Table(
        {
            establishmentId: row.establishment_id,
            identifier: row.identifier,
            active: row.active,
        },
        row.id,
    );
}

export class PostgresTablesRepository
    extends PostgresRepository
    implements ITablesRepository
{
    async findById(id: string, establishmentId: string): Promise<Table | null> {
        const row = await this.ofEstablishment(id, establishmentId).first();

        return row ? toTable(row) : null;
    }

    async findByIdForUpdate(
        id: string,
        establishmentId: string,
    ): Promise<Table | null> {
        const row = await this.ofEstablishment(id, establishmentId)
            .forUpdate()
            .first();

        return row ? toTable(row) : null;
    }

    async findByIdentifier(
        identifier: string,
        establishmentId: string,
    ): Promise<Table | null> {
        const row = await this.tables
            .where({ establishment_id: establishmentId })
            .whereRaw('lower(identifier) = lower(?)', [identifier])
            .first();

        return row ? toTable(row) : null;
    }

    async list(
        establishmentId: string,
        { includeInactive }: { includeInactive: boolean },
    ): Promise<ITableListItem[]> {
        const query = this.connection('tables')
            .leftJoin('bills', (join) =>
                join
                    .on('bills.table_id', 'tables.id')
                    .andOnVal('bills.status', 'OPEN'),
            )
            .where('tables.establishment_id', establishmentId)
            .select('tables.*', 'bills.id as open_bill_id');

        if (!includeInactive) {
            query.where('tables.active', true);
        }

        const rows: (ITableRow & { open_bill_id: string | null })[] =
            await query;

        return rows.map((row) => ({
            table: toTable(row),
            openBillId: row.open_bill_id,
        }));
    }

    async save(table: Table): Promise<void> {
        await rejectDuplicate(
            this.tables.insert({
                id: table.id,
                establishment_id: table.establishmentId,
                identifier: table.identifier,
                active: table.active,
            }),
            DUPLICATE_IDENTIFIER,
        );
    }

    async updateIdentifier(table: Table): Promise<void> {
        await rejectDuplicate(
            this.ofEstablishment(table.id, table.establishmentId).update({
                identifier: table.identifier,
            }),
            DUPLICATE_IDENTIFIER,
        );
    }

    async setActive(
        id: string,
        establishmentId: string,
        active: boolean,
    ): Promise<void> {
        await this.ofEstablishment(id, establishmentId).update({ active });
    }

    private get tables() {
        return this.connection<ITableRow>('tables');
    }

    private ofEstablishment(id: string, establishmentId: string) {
        return this.tables.where({ id, establishment_id: establishmentId });
    }
}
