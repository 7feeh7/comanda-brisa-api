import { z } from 'zod';
import { EMPLOYEE_ROLES } from '@/entities/Employee';

export const employeeResponseSchema = z.object({
    id: z.string(),
    name: z.string(),
    phone: z.string(),
    role: z.enum(EMPLOYEE_ROLES),
    active: z.boolean(),
    locked: z.boolean(),
});

export type IEmployeeResponse = z.infer<typeof employeeResponseSchema>;
