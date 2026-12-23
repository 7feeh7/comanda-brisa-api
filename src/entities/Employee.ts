import { randomUUID } from 'node:crypto';

export const EMPLOYEE_ROLES = ['WAITER', 'KITCHEN', 'OWNER'] as const;
export type EmployeeRole = (typeof EMPLOYEE_ROLES)[number];

export interface IEmployeeProps {
    establishmentId: string;
    name: string;
    phone: string;
    pinHash: string;
    role: EmployeeRole;
    active?: boolean;
    lockedUntil?: Date | null;
}

export class Employee {
    readonly id: string;
    readonly establishmentId: string;
    name: string;
    phone: string;
    pinHash: string;
    role: EmployeeRole;
    active: boolean;
    lockedUntil: Date | null;

    constructor(props: IEmployeeProps, id: string = randomUUID()) {
        this.id = id;
        this.establishmentId = props.establishmentId;
        this.name = props.name;
        this.phone = props.phone;
        this.pinHash = props.pinHash;
        this.role = props.role;
        this.active = props.active ?? true;
        this.lockedUntil = props.lockedUntil ?? null;
    }

    isLockedAt(moment: Date): boolean {
        return this.lockedUntil !== null && this.lockedUntil > moment;
    }
}
