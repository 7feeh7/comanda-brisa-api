import type { Employee, EmployeeRole } from '@/entities/Employee';

export interface IEmployeesFilter {
    active?: boolean;
    role?: EmployeeRole;
}

export interface IEmployeesRepository {
    findByPhone(phone: string): Promise<Employee | null>;
    findById(id: string, establishmentId: string): Promise<Employee | null>;
    list(
        establishmentId: string,
        filter: IEmployeesFilter,
    ): Promise<Employee[]>;
    save(employee: Employee): Promise<void>;
    update(employee: Employee): Promise<void>;
    resetPin(
        id: string,
        establishmentId: string,
        pinHash: string,
    ): Promise<void>;
    countActiveOwners(establishmentId: string): Promise<number>;
    /** Devolve o contador já somado, ou `null` se o login estiver bloqueado em `moment`. */
    registerLoginAttempt(
        id: string,
        establishmentId: string,
        moment: Date,
    ): Promise<number | null>;
    lockLogin(
        id: string,
        establishmentId: string,
        lockedUntil: Date,
    ): Promise<void>;
    clearLoginAttempts(id: string, establishmentId: string): Promise<void>;
}
