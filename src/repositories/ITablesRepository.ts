import type { Table } from '@/entities/Table';

export interface ITableListItem {
    table: Table;
    openBillId: string | null;
}

export interface ITablesRepository {
    findById(id: string, establishmentId: string): Promise<Table | null>;
    findByIdForUpdate(
        id: string,
        establishmentId: string,
    ): Promise<Table | null>;
    findByIdentifier(
        identifier: string,
        establishmentId: string,
    ): Promise<Table | null>;
    list(
        establishmentId: string,
        filter: { includeInactive: boolean },
    ): Promise<ITableListItem[]>;
    save(table: Table): Promise<void>;
    updateIdentifier(table: Table): Promise<void>;
    setActive(
        id: string,
        establishmentId: string,
        active: boolean,
    ): Promise<void>;
}
