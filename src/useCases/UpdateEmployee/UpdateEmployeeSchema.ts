import { z } from 'zod';
import { EMPLOYEE_ROLES } from '@/entities/Employee';
import {
    idParamsSchema,
    phoneSchema,
    pinSchema,
    textSchema,
} from '@/schemas/fields';

export const updateEmployeeParamsSchema = idParamsSchema;

export const updateEmployeeBodySchema = z.object({
    name: textSchema(120),
    phone: phoneSchema,
    role: z.enum(EMPLOYEE_ROLES),
    pin: pinSchema
        .optional()
        .describe('Obrigatório só ao mudar o perfil para OWNER'),
});
