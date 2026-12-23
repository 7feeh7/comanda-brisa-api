import type { Bill, BillStatus } from '@/entities/Bill';
import type { IEmployeeReference, ITableReference } from './references';

export interface IBillsFilter {
    status: BillStatus;
    tableId?: string;
}

export interface IBillDetails {
    bill: Bill;
    table: ITableReference;
    waiter: IEmployeeReference;
    closedBy: IEmployeeReference | null;
}

export interface IBillSummary extends IBillDetails {
    consumptionCents: number;
    undeliveredItems: number;
}

export interface IBillsRepository {
    findByIdForUpdate(
        id: string,
        establishmentId: string,
    ): Promise<Bill | null>;
    findOpenByTableForUpdate(
        tableId: string,
        establishmentId: string,
    ): Promise<Bill | null>;
    findDetails(
        id: string,
        establishmentId: string,
    ): Promise<IBillDetails | null>;
    list(
        establishmentId: string,
        filter: IBillsFilter,
    ): Promise<IBillSummary[]>;
    save(bill: Bill): Promise<void>;
    update(bill: Bill): Promise<void>;
}
