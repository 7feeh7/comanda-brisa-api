import { z } from 'zod';
import { EMPLOYEE_ROLES } from '@/entities/Employee';
import { employeeResponseSchema } from '@/schemas/employee';
import { booleanQuerySchema } from '@/schemas/fields';

export const listEmployeesQuerySchema = z.object({
    active: booleanQuerySchema.optional(),
    role: z.enum(EMPLOYEE_ROLES).optional(),
});

export const listEmployeesResponseSchema = z.array(employeeResponseSchema);
