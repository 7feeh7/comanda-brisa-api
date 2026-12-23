import { Employee, type EmployeeRole } from '@/entities/Employee';
import type {
    IEmployeesFilter,
    IEmployeesRepository,
} from '../IEmployeesRepository';
import { PostgresRepository } from './PostgresRepository';
import { rejectDuplicate } from './rejectDuplicate';

interface IEmployeeRow {
    id: string;
    establishment_id: string;
    name: string;
    phone: string;
    pin_hash: string;
    role: EmployeeRole;
    active: boolean;
    failed_login_attempts: number;
    locked_until: Date | null;
}

const DUPLICATE_PHONE = 'Telefone já cadastrado';

function toEmployee(row: IEmployeeRow): Employee {
    return new Employee(
        {
            establishmentId: row.establishment_id,
            name: row.name,
            phone: row.phone,
            pinHash: row.pin_hash,
            role: row.role,
            active: row.active,
            lockedUntil: row.locked_until,
        },
        row.id,
    );
}

export class PostgresEmployeesRepository
    extends PostgresRepository
    implements IEmployeesRepository
{
    async findByPhone(phone: string): Promise<Employee | null> {
        const row = await this.employees.where({ phone }).first();

        return row ? toEmployee(row) : null;
    }

    async findById(
        id: string,
        establishmentId: string,
    ): Promise<Employee | null> {
        const row = await this.ofEstablishment(id, establishmentId).first();

        return row ? toEmployee(row) : null;
    }

    async list(
        establishmentId: string,
        { active, role }: IEmployeesFilter,
    ): Promise<Employee[]> {
        const query = this.employees.where({
            establishment_id: establishmentId,
        });

        if (active !== undefined) {
            query.where({ active });
        }

        if (role) {
            query.where({ role });
        }

        const rows = await query.orderByRaw('lower(name), id');

        return rows.map(toEmployee);
    }

    async save(employee: Employee): Promise<void> {
        await rejectDuplicate(
            this.employees.insert({
                id: employee.id,
                establishment_id: employee.establishmentId,
                name: employee.name,
                phone: employee.phone,
                pin_hash: employee.pinHash,
                role: employee.role,
                active: employee.active,
            }),
            DUPLICATE_PHONE,
        );
    }

    async update(employee: Employee): Promise<void> {
        await rejectDuplicate(
            this.ofEstablishment(employee.id, employee.establishmentId).update({
                name: employee.name,
                phone: employee.phone,
                role: employee.role,
                active: employee.active,
            }),
            DUPLICATE_PHONE,
        );
    }

    async resetPin(
        id: string,
        establishmentId: string,
        pinHash: string,
    ): Promise<void> {
        await this.ofEstablishment(id, establishmentId).update({
            pin_hash: pinHash,
            failed_login_attempts: 0,
            locked_until: null,
        });
    }

    async countActiveOwners(establishmentId: string): Promise<number> {
        const rows = await this.employees
            .where({
                establishment_id: establishmentId,
                role: 'OWNER',
                active: true,
            })
            .select('id');

        return rows.length;
    }

    async registerLoginAttempt(
        id: string,
        establishmentId: string,
        moment: Date,
    ): Promise<number | null> {
        const [row] = await this.ofEstablishment(id, establishmentId)
            .where((unlocked) =>
                unlocked
                    .whereNull('locked_until')
                    .orWhere('locked_until', '<=', moment),
            )
            .increment('failed_login_attempts', 1)
            .returning('failed_login_attempts');

        return row?.failed_login_attempts ?? null;
    }

    async lockLogin(
        id: string,
        establishmentId: string,
        lockedUntil: Date,
    ): Promise<void> {
        await this.ofEstablishment(id, establishmentId).update({
            failed_login_attempts: 0,
            locked_until: lockedUntil,
        });
    }

    async clearLoginAttempts(
        id: string,
        establishmentId: string,
    ): Promise<void> {
        await this.ofEstablishment(id, establishmentId).update({
            failed_login_attempts: 0,
            locked_until: null,
        });
    }

    private get employees() {
        return this.connection<IEmployeeRow>('employees');
    }

    private ofEstablishment(id: string, establishmentId: string) {
        return this.employees.where({ id, establishment_id: establishmentId });
    }
}
