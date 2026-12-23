import type { Employee } from '@/entities/Employee';
import type { IEmployeeResponse } from '@/schemas/employee';

export function toEmployeeResponse(employee: Employee): IEmployeeResponse {
    return {
        id: employee.id,
        name: employee.name,
        phone: employee.phone,
        role: employee.role,
        active: employee.active,
        locked: employee.isLockedAt(new Date()),
    };
}
