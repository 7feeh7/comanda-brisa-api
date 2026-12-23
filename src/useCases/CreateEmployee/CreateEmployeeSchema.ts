import { z } from 'zod';
import { EMPLOYEE_ROLES } from '@/entities/Employee';
import { phoneSchema, pinSchema, textSchema } from '@/schemas/fields';

export const createEmployeeBodySchema = z.object({
    name: textSchema(120),
    phone: phoneSchema,
    pin: pinSchema,
    role: z.enum(EMPLOYEE_ROLES),
});
