import { randomUUID } from 'node:crypto';

export const BILL_STATUSES = ['OPEN', 'CLOSED', 'CANCELED'] as const;
export type BillStatus = (typeof BILL_STATUSES)[number];

export interface IBillProps {
    establishmentId: string;
    tableId: string;
    waiterId: string;
    status?: BillStatus;
    openedAt: Date;
    closedAt?: Date | null;
    closedByEmployeeId?: string | null;
}

export class Bill {
    readonly id: string;
    readonly establishmentId: string;
    readonly tableId: string;
    readonly waiterId: string;
    readonly openedAt: Date;
    status: BillStatus;
    closedAt: Date | null;
    closedByEmployeeId: string | null;

    constructor(props: IBillProps, id: string = randomUUID()) {
        this.id = id;
        this.establishmentId = props.establishmentId;
        this.tableId = props.tableId;
        this.waiterId = props.waiterId;
        this.openedAt = props.openedAt;
        this.status = props.status ?? 'OPEN';
        this.closedAt = props.closedAt ?? null;
        this.closedByEmployeeId = props.closedByEmployeeId ?? null;
    }

    finish(
        status: Exclude<BillStatus, 'OPEN'>,
        employeeId: string,
        moment: Date,
    ): void {
        this.status = status;
        this.closedAt = moment;
        this.closedByEmployeeId = employeeId;
    }
}
